<template>
  <section class="section">
    <h1 class="title">Products</h1>
    <ProductGrid :products="items" />
    <router-view />
  </section>
</template>

<script setup lang="ts">
import type { Product } from '@/types/products'
import ProductGrid from '@/components/products/ProductGrid.vue';
import { ref } from 'vue';

const items = ref<Product[]>([])
</script>
