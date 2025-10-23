<template>
  <div class="tags">
    <span v-if="categoryName" class="tag is-info">{{ categoryName }}</span>
    <span v-if="subcategoryName" class="tag is-light">{{ subcategoryName }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCategories } from '@/composables/useCategories'

const props = defineProps<{ categoryId?: string; subcategoryId?: string }>()
const cats = useCategories()

const categoryName = computed(
  () => cats.categories.value.find((c) => c.id === props.categoryId)?.name,
)
const subcategoryName = computed(
  () => cats.subcatsOf(props.categoryId || '').find((s) => s.id === props.subcategoryId)?.name,
)
</script>
