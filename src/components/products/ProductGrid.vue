<template>
  <div>
    <EmptyState v-if="!products.length"
        title="No Products Found"
        description="There are currently no products to display."
    />

    <div v-else class="columns is-multiline">
      <div
        v-for="p in products"
        :key="p.id"
        class="column is-12-mobile is-6-tablet is-4-desktop is-3-widescreen"
      >
        <ProductCard :product="p" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '@/types/products'
import ProductCard from '@/components/products/ProductCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue';

defineProps<{ products: Product[] }>()
</script>