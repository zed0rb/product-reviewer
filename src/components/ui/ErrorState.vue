<template>
  <div class="box has-text-centered">
    <p class="title is-6 mb-2">{{ title || 'Something went wrong' }}</p>
    <p v-if="message" class="has-text-grey mb-3">{{ message }}</p>
    <div class="buttons is-centered">
      <button
        v-if="showRetry"
        class="button is-primary is-small"
        type="button"
        @click="$emit('retry')"
      >
        Retry
      </button>
      <button v-if="showBack" class="button is-light is-small" type="button" @click="$emit('back')">
        Back
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
  message?: string
  showRetry?: boolean
  showBack?: boolean
}>()
defineEmits<{ (e: 'retry'): void; (e: 'back'): void }>()
</script>
