<template>
  <div v-if="fileUrls.length" class="box">
    <p class="title is-6">Files</p>
    <ul class="mt-2">
      <li v-for="(u, i) in fileUrls" :key="i">
        <a :href="u" target="_blank" rel="noopener">
          PDF #{{ i + 1 }}
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/types/products'
import { pbFileUrl, PB_COLLECTIONS } from '@/config/env'

const props = defineProps<{ product: Product }>()
const fileUrls = computed(() => {
  const files = Array.isArray(props.product.files) ? props.product.files : []
  return files.map(f => pbFileUrl(PB_COLLECTIONS.products, props.product.id, f))
})
</script>
