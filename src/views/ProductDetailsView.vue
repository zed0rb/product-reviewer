<template>
  <section class="section" v-if="product">
    <GoBack />

    <h1 class="title">{{ product.name }}</h1>
    <ProductMeta :category-id="product.category_id" :subcategory-id="product.sub_category_id" />

    <div class="columns mt-3">
      <div class="column is-7">
        <ImageCarousel :product="product" :autoplayMs="2000" :showThumbs="true" />
        <div class="box">
          <p class="title is-6">Description</p>
          <p class="content">{{ product.description }}</p>
        </div>
        <PdfList :product="product" />
      </div>

      <div class="column is-5">
        <ReviewsList :product-id="product.id" />
      </div>
    </div>
  </section>

  <section v-else class="section">
    <div class="box has-text-centered">Loading…</div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import type { Product } from '@/types/products'
import { useNotifications } from '@/composables/useNotifications'
import { useProducts } from '@/composables/useProducts'
import ReviewsList from '@/components/reviews/ReviewsList.vue'
import GoBack from '@/components/ui/GoBack.vue'
import ProductMeta from '@/components/product/ProductMeta.vue'
import ImageCarousel from '@/components/product/ImageCarousel.vue'
import PdfList from '@/components/product/PdfList.vue'

const route = useRoute()
const { error: notifyError } = useNotifications()
const { fetchOne } = useProducts()

const product = ref<Product | null>(null)

async function load() {
  try {
    const id = String(route.params.id)
    product.value = await fetchOne(id)
  } catch {
    notifyError('Failed to load product')
    product.value = null
  }
}
onMounted(load)
</script>
