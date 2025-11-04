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
      :categories="categories"
      :subcats="subcats"
      v-model:categoryId="categoryId"
      v-model:subcategoryId="subcategoryId"
    />

    <AsyncBlock
      :loading="loading || catsLoading"
      :error="error || catsError || null"
      title="Failed to load products"
      :onRetry="onRetry"
    >
      <ProductGrid
        :products="items"
        :canManage="auth.isAdmin"
        @edit="onEdit"
        @delete="askDelete"
      />
    </AsyncBlock>

    <UiPagination
      class="mt-4"
      v-model:page="page"
      v-model:perPage="perPage"
      :total-items="totalItems"
    />

    <Modal v-model:open="showCreate" title="Create product">
      <ProductForm
        :key="createFormKey"
        mode="create"
        @submit="submitCreate"
        @cancel="showCreate = false"
      />
    </Modal>

    <Modal v-model:open="showEdit" title="Update product" v-if="editProduct">
      <ProductForm
        :key="editFormKey"
        mode="update"
        :product="editProduct"
        @submit="submitUpdate"
        @cancel="showEdit = false"
      />
    </Modal>

    <Modal v-model:open="showDelete" title="Delete product">
      <DeleteConfirm
        v-if="deleteTarget"
        :name="deleteTarget.name"
        @cancel="onCancelDelete"
        @confirm="onConfirmDelete"
      />
    </Modal>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue'
import { storeToRefs } from 'pinia'

import SearchBar from '@/components/ui/SearchBar.vue'
import FiltersBar from '@/components/products/CategoryFilter.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import { useProducts } from '@/composables/useProducts'
import { useCategoriesStore } from '@/stores/categories.store'
import { useNotifications } from '@/composables/useNotifications'
import { useAuthStore } from '@/stores/auth.store'
import Modal from '@/components/ui/UiModal.vue'
import ProductForm from '@/components/products/ProductForm.vue'
import DeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import { createProduct, updateProduct, deleteProduct } from '@/services/products.service'
import { deleteReviewsByProduct } from '@/services/reviews.service'
import type { Product } from '@/types/products'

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
  removeLocal,
} = useProducts()

const cats = useCategoriesStore()
const { categories, loading: catsLoadingRef, error: catsErrorRef } = storeToRefs(cats)
const catsLoading = computed(() => catsLoadingRef.value)
const catsError = computed(() => catsErrorRef.value || '')

const subcats = computed(() => cats.subcatsOf(categoryId.value))

const { error: notifyError, success } = useNotifications()
const auth = useAuthStore()

const showCreate = ref(false)
const createFormKey = ref(0)
function openCreate() {
  createFormKey.value++
  showCreate.value = true
}
watch(showCreate, (open, wasOpen) => {
  if (!open && wasOpen) createFormKey.value++
})

const showEdit = ref(false)
const editProduct = ref<Product | null>(null)
const editFormKey = ref(0)
function onEdit(p: Product) {
  editProduct.value = p
  editFormKey.value++
  showEdit.value = true
}
watch(showEdit, (open, wasOpen) => {
  if (!open && wasOpen) {
    editFormKey.value++
    editProduct.value = null
  }
})

const showDelete = ref(false)
const deleteTarget = ref<Product | null>(null)
const deleting = ref(false)

function askDelete(p: Product) {
  deleteTarget.value = p
  showDelete.value = true
}
function onCancelDelete() {
  if (deleting.value) return
  showDelete.value = false
  deleteTarget.value = null
}
async function onConfirmDelete() {
  if (!deleteTarget.value || deleting.value) return
  deleting.value = true
  try {
    const productId = deleteTarget.value.id
    await deleteReviewsByProduct(productId)
    await deleteProduct(productId)

    removeLocal(productId)
    success('Product deleted.')
    showDelete.value = false
    deleteTarget.value = null
  } catch (e) {
    notifyError((e as Error).message || 'Failed to delete product')
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  try {
    if (!categories.value.length) await cats.fetchAll()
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

async function submitUpdate(fd: FormData) {
  if (!editProduct.value) return
  try {
    await updateProduct(editProduct.value.id, fd)
    success('Product updated.')
    showEdit.value = false
    await fetchList()
  } catch (e) {
    notifyError((e as Error).message || 'Failed to update product')
  }
}
</script>
