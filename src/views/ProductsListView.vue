<template>
  <section class="section">
    <h1 class="title">Products</h1>

    <SearchBar
      v-model="store.q"
      placeholder="Search by name, short description, or description…"
      :debounceMs="300"
      @input-debounced="fetch"
      @submit="fetch"
      @clear="fetch"
    />

    <div v-if="store.loading" class="box has-text-centered">Loading…</div>
    <ProductGrid v-else :products="store.items" />
  </section>
</template>

<script setup lang="ts">
import ProductGrid from '@/components/products/ProductGrid.vue'
import SearchBar from '@/components/ui/SearchBar.vue'
import { useProductsStore } from '@/stores/products.store'
import { useNotifications } from '@/composables/useNotifications'
import { onMounted } from 'vue'

const store = useProductsStore()
const { error: notifyError } = useNotifications()

async function fetch() {
  try { await store.fetchList() } catch (e) { notifyError((e as Error).message) }
}

onMounted(fetch)
</script>
