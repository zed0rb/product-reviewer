<template>
  <section class="section">
    <h1 class="title">Products</h1>
    <div v-if="store.loading" class="box has-text-centered">Loading…</div>
    <ProductGrid v-else :products="store.items" />
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import ProductGrid from '@/components/products/ProductGrid.vue'
import { useProductsStore } from '@/stores/products.store'
import { useNotifications } from '@/composables/useNotifications'

const store = useProductsStore()
const { error: notifyError } = useNotifications()

onMounted(async () => {
  try { await store.fetchList() } catch { notifyError('Failed to load products') }
})
</script>
