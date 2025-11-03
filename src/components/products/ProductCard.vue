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
      <p class="title is-5 mb-1 wrap-anywhere">{{ product.name }}</p>

      <p class="has-text-grey is-size-7 mb-2 wrap-anywhere line-clamp">
        {{ product.short_description }}
      </p>

      <div class="is-flex is-align-items-center is-justify-content-space-between">
        <div>
          <RatingStars :value="avg" :showValue="true" />
          <span class="is-size-7 has-text-grey ml-2">
            {{ count > 0 ? `${count} review${count === 1 ? '' : 's'}` : '' }}
          </span>
        </div>
        <span v-if="loading" class="tag is-light is-size-7">rating…</span>
      </div>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { onMounted, watch, computed } from 'vue'
import type { Product } from '@/types/products'
import { pbFileUrl, PB_COLLECTIONS } from '@/config/env'
import { useProductRating } from '@/composables/useProductRating'
import RatingStars from '@/components/ui/RatingStars.vue'

const props = defineProps<{ product: Product }>()
const coverUrl = computed(() =>
  props.product.cover_image
    ? pbFileUrl(PB_COLLECTIONS.products, props.product.id, props.product.cover_image)
    : '',
)
const { avg, count, loading, loadRating } = useProductRating()

onMounted(() => {
  void loadRating(props.product.id)
})
watch(
  () => props.product.id,
  (id) => {
    void loadRating(id)
  },
)
</script>

<style scoped>
.product-card {
  display: block;
  height: 100%;
}

.wrap-anywhere {
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.placeholder {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}
.placeholder-inner {
  color: #888;
  font-size: 0.95rem;
}
</style>
