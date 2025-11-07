<template>
  <div>
    <div v-if="!items.length" class="has-text-grey">No reviews yet.</div>
    <div v-else class="mt-3">
      <ReviewItem
        v-for="r in items"
        :key="r.id"
        :review="r"
        :is-admin="isAdmin"
        :deleting-id="deletingId"
        @delete="(p) => $emit('delete', p)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Review } from '@/types/reviews'
import ReviewItem from './ReviewItem.vue'

defineProps<{
  items: Review[]
  isAdmin: boolean
  deletingId: string | null
}>()

defineEmits<{
  (e: 'delete', payload: { id: string; userName: string; reviewText: string }): void
}>()
</script>
