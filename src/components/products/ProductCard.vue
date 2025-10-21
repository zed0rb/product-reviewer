<template>
  <router-link
    class="card product-card"
    :to="{ name: 'product-details', params: { id: product.id } }"
  >
    <div class="card-image">
      <figure class="image is-4by3">
        <img v-if="coverUrl" :src="coverUrl" :alt="product.name" />
        <div v-else class="placeholder"><span class="placeholder-inner">No image</span></div>
      </figure>
    </div>

    <div class="card-content">
      <p class="title is-5 mb-1">{{ product.name }}</p>
      <p class="has-text-grey is-size-7">{{ product.short_description }}</p>
      <p>rating</p>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/types/products'
import { pbFileUrl, PB_PRODUCTS_COLLECTION } from '@/config/env'

const props = defineProps<{ product: Product }>()
const coverUrl = computed(() =>
  props.product.cover_image
    ? pbFileUrl(PB_PRODUCTS_COLLECTION, props.product.id, props.product.cover_image)
    : ''
)
</script>

<style scoped>
.product-card { display: block; height: 100%; }
.placeholder { height: 100%; display:flex; align-items:center; justify-content:center; background:#f5f5f5; }
.placeholder-inner { color:#888; font-size:.95rem; }
</style>
