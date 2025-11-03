<template>
  <section class="section">
    <h1 class="title">Products</h1>

    <div class="is-flex is-justify-content-space-between is-align-items-center mb-3">
      <SearchBar v-model="q" placeholder="Search by name, short description, or description…" />
      <button
        v-if="auth.isAdmin"
        class="button is-primary ml-3"
        type="button"
        @click="openCreate"
      >
        + Create product
      </button>
    </div>

    <FiltersBar
      :categories="cats.categories.value"
      :subcats="cats.subcatsOf(categoryId)"
      v-model:categoryId="categoryId"
      v-model:subcategoryId="subcategoryId"
    />

    <AsyncBlock
      :loading="loading || cats.loading.value"
      :error="error || cats.error.value || null"
      title="Failed to load products"
      :onRetry="onRetry"
    >
      <ProductGrid :products="items" />
    </AsyncBlock>

    <UiPagination
      class="mt-4"
      v-model:page="page"
      v-model:perPage="perPage"
      :total-items="totalItems"
    />

    <Modal v-model:open="showCreate" title="Create product">
      <ProductForm
        :key="formKey"
        mode="create"
        @submit="submitCreate"
        @cancel="showCreate = false"
      />
    </Modal>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import SearchBar from '@/components/ui/SearchBar.vue'
import FiltersBar from '@/components/products/CategoryFilter.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import { useProducts } from '@/composables/useProducts'
import { useCategories } from '@/composables/useCategories'
import { useNotifications } from '@/composables/useNotifications'
import { useAuthStore } from '@/stores/auth.store'
import Modal from '@/components/ui/UiModal.vue'
import ProductForm from '@/components/products/ProductForm.vue'
import { createProduct } from '@/services/products.service'

const {
  items,
  loading,
  error,
  q,
  categoryId,
  subcategoryId,
  page,
  perPage,
  totalItems,
  fetchList,
} = useProducts()
const cats = useCategories()
const { error: notifyError, success } = useNotifications()
const auth = useAuthStore()

const showCreate = ref(false)
const formKey = ref(0)

function openCreate() {
  formKey.value++
  showCreate.value = true
}

watch(showCreate, (open, wasOpen) => {
  if (!open && wasOpen) formKey.value++
})

onMounted(async () => {
  try {
    await cats.fetchAll()
  } catch (e) {
    notifyError((e as Error).message)
  }
})

async function onRetry() {
  await Promise.allSettled([cats.fetchAll(true), fetchList()])
}

async function submitCreate(fd: FormData) {
  try {
    await createProduct(fd)
    success('Product created.')
    showCreate.value = false
    await fetchList()
  } catch (e) {
    notifyError((e as Error).message || 'Failed to create product')
  }
}
</script>
