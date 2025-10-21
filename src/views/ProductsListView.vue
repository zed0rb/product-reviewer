<template>
  <section class="section">
    <h1 class="title">Products</h1>

    <SearchBar v-model="store.q" placeholder="Search by name, short description, or description…" />

    <FiltersBar
      :categories="cats.categories"
      :subcats="cats.subcatsOf(store.categoryId)"
      v-model:categoryId="store.categoryId"
      v-model:subcategoryId="store.subcategoryId"
    />

    <div v-if="store.loading || cats.loading" class="box has-text-centered">Loading…</div>
    <ProductGrid v-else :products="store.items" />

    <UiPagination
      class="mt-4"
      v-model:page="store.page"
      v-model:perPage="store.perPage"
      :total-items="store.totalItems"
    />
  </section>
</template>

<script setup lang="ts">
import SearchBar from '@/components/ui/SearchBar.vue'
import FiltersBar from '@/components/products/CategoryFilter.vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import { useProductsStore } from '@/stores/products.store'
import { useCategoriesStore } from '@/stores/categories.store'
import { useNotifications } from '@/composables/useNotifications'
import { onMounted } from 'vue'

const store = useProductsStore()
const cats = useCategoriesStore()
const { error: notifyError } = useNotifications()

onMounted(async () => {
  try { await cats.fetchAll() } catch (e) { notifyError((e as Error).message) }
})
</script>
