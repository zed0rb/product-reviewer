<template>
  <div>
    <EmptyState
      v-if="!products.length"
      title="No Products Found"
      description="There are currently no products to display."
    />

    <div v-else class="columns is-multiline">
      <div
        v-for="p in products"
        :key="p.id"
        class="column is-12-mobile is-6-tablet is-4-desktop is-3-widescreen"
      >
        <div class="is-flex is-flex-direction-column" style="height: 100%">
          <div class="is-flex-grow-1">
            <ProductCard :product="p" />
          </div>

          <nav v-if="canManage" class="level mt-2">
            <div class="level-left">
              <a class="level-item has-text-link" @click="$emit('edit', p)">Edit</a>
            </div>
            <div class="level-right">
              <a class="level-item has-text-danger" @click="$emit('delete', p)">Delete</a>
            </div>
          </nav>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '@/types/products'
import ProductCard from '@/components/products/ProductCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

defineProps<{
  products: Product[]
  canManage?: boolean
}>()

defineEmits<{
  (e: 'edit', product: Product): void
  (e: 'delete', product: Product): void
}>()
</script>
