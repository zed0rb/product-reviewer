<template>
    <router-link class="card product-card" :to="{ name: 'product-details', params: { id: product.id }}">
        <div class="card-image">
            <figure class="image is-4by3">
                <img :src="product.coverUrl" :alt="product.name" />
            </figure>
        </div>
        <div class="card-content">
            <p class="title is-5 mb-1">{{ product.name }}</p>
            <p class="has-text-grey is-size-7">{{ product.shortDescription }}</p>
            <p>rating</p>
        </div>
    </router-link>
</template>

<script setup lang="ts">
import type { Product } from '@/types/products'
defineProps<{ product: Product }>()
</script>

<style scoped>
.product-card { display: block; height: 100%; }
</style>