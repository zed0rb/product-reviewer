<template>
  <div class="tags">
    <span v-if="categoryName" class="tag is-info">{{ categoryName }}</span>
    <span v-if="subcategoryName" class="tag is-light">{{ subcategoryName }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategoriesStore } from '@/stores/categories.store'
import type { Product } from '@/types/products'

const props = defineProps<{ product?: Product; categoryId?: string; subcategoryId?: string }>()

const cats = useCategoriesStore()
const { categories, subcategories } = storeToRefs(cats)

onMounted(async () => {
  if (!categories.value.length) {
    try {
      await cats.fetchAll()
    } catch {
      /* surfaced elsewhere */
    }
  }
})

const expandedCategoryName = computed(
  () => props.product?.expand?.category_id && props.product.expand.category_id.name,
)
const expandedSubcategoryName = computed(
  () => props.product?.expand?.sub_category_id && props.product.expand.sub_category_id.name,
)

const cid = computed(() => props.product?.category_id ?? props.categoryId ?? '')
const sid = computed(() => props.product?.sub_category_id ?? props.subcategoryId ?? '')

const categoryName = computed(
  () => expandedCategoryName.value ?? categories.value.find((c) => c.id === cid.value)?.name,
)

const subcatPool = computed(() => {
  const list = cats.subcatsOf(cid.value)
  return list?.length ? list : subcategories.value
})

const subcategoryName = computed(
  () => expandedSubcategoryName.value ?? subcatPool.value.find((s) => s.id === sid.value)?.name,
)
</script>
