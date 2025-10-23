<template>
  <div class="rating" :aria-label="`Rating ${display}/5`" role="img">
    <span v-for="i in 5" :key="i" class="star">
      <span v-if="display >= i">★</span>
      <span v-else-if="display >= i - 0.5">☆</span>
      <span v-else>☆</span>
    </span>
    <span v-if="showValue" class="value is-size-7 has-text-grey ml-1"
      >({{ value?.toFixed(1) ?? 'No rating' }})</span
    >
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(
  defineProps<{
    value: number | null
    showValue?: boolean
  }>(),
  { showValue: false },
)

const display = computed(() => {
  if (props.value == null || Number.isNaN(props.value)) return 0
  const v = Math.max(0, Math.min(5, props.value))
  return Math.round(v * 2) / 2
})
</script>

<style scoped>
.rating {
  display: inline-flex;
  align-items: center;
}
.star {
  font-size: 0.95rem;
  line-height: 1;
}
</style>
