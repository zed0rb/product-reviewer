<template>
  <div class="notification" :class="colorClass" role="status">
    <button class="delete" aria-label="Close notification" @click="$emit('close', notification.id)" />
    {{ notification.message }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { UINotification } from '@/types/notifications'

const props = defineProps<{
  notification: UINotification
}>()

defineEmits<{
  (e: 'close', id: string): void
}>()

const colorClass = computed(() =>
  props.notification.type === 'success' ? 'is-success' : 'is-danger'
)
</script>
