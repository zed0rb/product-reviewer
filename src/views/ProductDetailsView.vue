<template>
  <section class="section">
    <GoBack />

    <AsyncBlock
      :loading="loading"
      :error="errMsg || null"
      title="Failed to load product"
      :onRetry="load"
      @back="$router.back()"
    >
      <template #default>
        <h1 class="title">{{ product!.name }}</h1>
        <ProductMeta
          :category-id="product!.category_id"
          :subcategory-id="product!.sub_category_id"
        />

        <div class="columns mt-3">
          <div class="column is-7">
            <ImageCarousel :product="product!" :autoplayMs="2000" :showThumbs="true" />
            <div class="box">
              <p class="title is-6">Description</p>
              <p class="content">{{ product!.description }}</p>
            </div>
            <PdfList :product="product!" />
          </div>

          <div class="column is-5">
            <ReviewsList :product-id="product!.id" />
          </div>
        </div>
      </template>
    </AsyncBlock>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import type { Product } from '@/types/products'
import { useNotifications } from '@/composables/useNotifications'
import { useProducts } from '@/composables/useProducts'
import GoBack from '@/components/ui/GoBack.vue'
import ProductMeta from '@/components/product/ProductMeta.vue'
import ImageCarousel from '@/components/product/ImageCarousel.vue'
import PdfList from '@/components/product/PdfList.vue'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import ReviewsList from '@/components/reviews/ReviewsList.vue'

const route = useRoute()
const { error: notifyError } = useNotifications()
const { fetchOne, error: productsError, loading } = useProducts()
const product = ref<Product | null>(null)
const errMsg = computed(() => productsError.value)

async function load() {
  product.value = null
  try {
    const id = String(route.params.id)
    product.value = await fetchOne(id)
  } catch (e) {
    notifyError((e as Error).message || 'Failed to load product')
  }
}
onMounted(load)
</script>
