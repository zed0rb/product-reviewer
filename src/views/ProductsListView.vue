<template>
  <section class="section">
    <h1 class="title">Products</h1>

    <SearchBar
      v-model="q"
      placeholder="Search by name, short description, or description…"
    />

    <FiltersBar
      :categories="cats.categories"
      :subcats="cats.subcatsOf(categoryId)"
      v-model:categoryId="categoryId"
      v-model:subcategoryId="subcategoryId"
    />

    <div v-if="loading || cats.loading" class="box has-text-centered">Loading…</div>
    <ProductGrid v-else :products="items" />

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
import { useProducts } from '@/composables/useProducts'
import { useCategoriesStore } from '@/stores/categories.store'
import { useNotifications } from '@/composables/useNotifications'

const {
  items, loading,
  q, categoryId, subcategoryId,
  page, perPage, totalItems,
} = useProducts()

const cats = useCategoriesStore()
const { error: notifyError } = useNotifications()

onMounted(async () => {
  try { await cats.fetchAll() } catch (e) { notifyError((e as Error).message) }
})


</script>
