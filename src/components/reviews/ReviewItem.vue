<template>
  <article class="media">
    <div class="media-content">
      <div class="content">
        <p class="is-flex is-align-items-center is-justify-content-space-between">
          <span><strong>{{ userName }}</strong></span>
          <span class="is-flex is-align-items-center">
            <RatingStars :value="Number(review.evualation)" />
            <span class="is-size-7 has-text-grey ml-1">{{ Number(review.evualation) }}/5</span>
          </span>
        </p>

        <p
          :id="`review-text-${review.id}`"
          class="content review-text is-size-6"
          :class="{ 'is-clamped': !expanded }"
        >
          {{ review.review }}
        </p>

        <div v-if="isLong" class="mt-1">
          <button
            class="button is-text is-small p-0"
            type="button"
            :aria-controls="`review-text-${review.id}`"
            :aria-expanded="expanded ? 'true' : 'false'"
            @click="expanded = !expanded"
          >
            {{ expanded ? 'Show less' : 'Show more' }}
          </button>
        </div>

        <div v-if="isAdmin" class="mt-2">
          <button
            class="button is-small is-light is-danger"
            type="button"
            :disabled="deletingId === review.id"
            @click="emitDelete()"
          >
            <span v-if="deletingId === review.id">…</span>
            <span v-else>Delete</span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import RatingStars from '@/components/ui/RatingStars.vue'
import type { Review } from '@/types/reviews'

const props = defineProps<{
  review: Review
  isAdmin: boolean
  deletingId: string | null
}>()

const emit = defineEmits<{
  (e: 'delete', payload: { id: string; userName: string; reviewText: string }): void
}>()

const expanded = ref(false)
const userName = computed(() => props.review.expand?.user_id?.name || 'User')
const isLong = computed(() => (props.review.review?.length ?? 0) > 240)

function emitDelete() {
  const text = props.review.review || ''
  emit('delete', {
    id: props.review.id,
    userName: userName.value,
    reviewText: text,
  })
}
</script>

<style scoped>
.review-text {
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.review-text.is-clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 4;
  -webkit-line-clamp: 4;
  overflow: hidden;
}
@supports (line-clamp: 3) {
  .review-text.is-clamped {
    display: block;
    -webkit-box-orient: initial;
    line-clamp: initial;
    -webkit-line-clamp: initial;
    overflow: clip;
  }
}
</style>