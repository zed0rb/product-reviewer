<!-- Purpose: Centralized Loading/Error handling wrapper-->
<template>
  <div>
    <ErrorState
      v-if="error"
      :title="title"
      :message="error"
      :showRetry="!!onRetry"
      @retry="onRetry?.()"
      @back="$emit('back')"
    />

    <div v-else-if="loading" class="box has-text-centered">
      <slot name="loading">Loading…</slot>
    </div>

    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import ErrorState from './ErrorState.vue'

defineProps<{
  loading: boolean
  error?: string | null
  title?: string
  onRetry?: (() => void) | null
}>()

defineEmits<{ (e: 'back'): void }>()
</script>
