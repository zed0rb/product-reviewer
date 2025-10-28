<template>
  <div class="tags">
    <span v-if="categoryName" class="tag is-info">{{ categoryName }}</span>
    <span v-if="subcategoryName" class="tag is-light">{{ subcategoryName }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCategories } from '@/composables/useCategories'
import type { Product } from '@/types/products'

const props = defineProps<{ product?: Product; categoryId?: string; subcategoryId?: string }>()
const cats = useCategories()

const expandedCategoryName = computed(
  () => props.product?.expand?.category_id && props.product.expand.category_id.name,
)
const expandedSubcategoryName = computed(
  () => props.product?.expand?.sub_category_id && props.product.expand.sub_category_id.name,
)

const categoryName = computed(
  () =>
    expandedCategoryName.value ??
    cats.categories.value.find((c) => c.id === (props.product?.category_id ?? props.categoryId))
      ?.name,
)

const subcategoryName = computed(
  () =>
    expandedSubcategoryName.value ??
    cats
      .subcatsOf(props.product?.category_id ?? props.categoryId)
      ?.find((s) => s.id === (props.product?.sub_category_id ?? props.subcategoryId))?.name,
)
</script>
