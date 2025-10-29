<!-- src/views/ProductDetailsView.vue -->
<template>
  <section class="section">
    <GoBack />

    <AsyncBlock
      :loading="booting || loading"
      :error="errMsg || null"
      title="Failed to load product"
      :onRetry="load"
      @back="$router.back()"
    >
      <template #default>
        <template v-if="product">
          <div class="is-flex is-justify-content-space-between is-align-items-center mb-3">
            <h1 class="title">{{ product.name }}</h1>
            <div v-if="auth.isAdmin" class="buttons">
              <button class="button" type="button" @click="showEdit = true">Update product</button>
              <button class="button is-danger" type="button" @click="showDelete = true">Delete product</button>
            </div>
          </div>

          <ProductMeta :product="product" />

          <div class="columns mt-3">
            <div class="column is-7">
              <ImageCarousel :product="product" :autoplayMs="2000" :showThumbs="true" />
              <div class="box">
                <p class="title is-6">Description</p>
                <p class="content">{{ product.description }}</p>
              </div>
              <PdfList :product="product" />
            </div>

            <div class="column is-5">
              <ReviewsList :product-id="product.id" />
            </div>
          </div>
        </template>
      </template>
    </AsyncBlock>

    <Modal v-model:open="showEdit" title="Update product">
      <ProductForm
        v-if="product"
        mode="update"
        :product="product"
        @submit="submitUpdate"
        @cancel="showEdit = false"
      />
    </Modal>

    <Modal v-model:open="showDelete" title="Delete product">
      <ProductDeleteConfirm
        :name="product?.name || ''"
        @cancel="showDelete = false"
        @confirm="confirmDelete"
      />
    </Modal>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Product } from '@/types/products'
import { useNotifications } from '@/composables/useNotifications'
import { useProducts } from '@/composables/useProducts'
import { useAuthStore } from '@/stores/auth.store'
import Modal from '@/components/ui/UiModal.vue'
import ProductForm from '@/components/products/ProductForm.vue'
import ProductDeleteConfirm from '@/components/products/ProductDeleteConfirm.vue'
import { updateProduct as apiUpdateProduct, deleteProduct as apiDeleteProduct } from '@/services/products.service'
import GoBack from '@/components/ui/GoBack.vue'
import ProductMeta from '@/components/product/ProductMeta.vue'
import ImageCarousel from '@/components/product/ImageCarousel.vue'
import PdfList from '@/components/product/PdfList.vue'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import ReviewsList from '@/components/reviews/ReviewsList.vue'

const route = useRoute()
const router = useRouter()
const { error: notifyError, success } = useNotifications()
const { fetchOne, error: productsError, loading, removeLocal, refresh, byId, items } = useProducts()
const auth = useAuthStore()

const product = ref<Product | null>(null)
const errMsg = computed(() => productsError.value)
const booting = ref(true)

const showEdit = ref(false)
const showDelete = ref(false)

async function load() {
  booting.value = true
  product.value = null
  try {
    const id = String(route.params.id)
    product.value = await fetchOne(id)
  } catch (e: unknown) {
    const status = (e as { response?: { status?: number } })?.response?.status ?? 0
    if (status === 404) {
      await router.replace({ name: 'products' })
      return
    }
    notifyError((e as Error).message || 'Failed to load product')
  } finally {
    booting.value = false
  }
}

async function submitUpdate(fd: FormData) {
  if (!product.value) return
  try {
    // use API response as the source of truth to avoid stale cache
    const updated = await apiUpdateProduct(product.value.id, fd)

    // update local detail
    product.value = updated

    // update cache map
    byId.value[updated.id] = updated

    // update list array (if present)
    const idx = items.value.findIndex(p => p.id === updated.id)
    if (idx !== -1) items.value[idx] = updated

    success('Product updated.')
    showEdit.value = false
  } catch (e) {
    notifyError((e as Error).message || 'Failed to update product')
  }
}

async function confirmDelete() {
  if (!product.value) return
  try {
    const id = product.value.id
    await apiDeleteProduct(id)
    removeLocal?.(id)
    success('Product deleted.')
    showDelete.value = false
    await router.replace({ name: 'products' })
    void refresh?.()
  } catch (e) {
    notifyError((e as Error).message || 'Failed to delete product')
  }
}

onMounted(load)
</script>
