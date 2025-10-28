<template>
  <section class="section">
    <h1 class="title">Products</h1>

    <SearchBar v-model="q" placeholder="Search by name, short description, or description…" />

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
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import SearchBar from '@/components/ui/SearchBar.vue'
import FiltersBar from '@/components/products/CategoryFilter.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import { useProducts } from '@/composables/useProducts'
import { useCategories } from '@/composables/useCategories'
import { useNotifications } from '@/composables/useNotifications'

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
const { error: notifyError } = useNotifications()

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
</script>
