<template>
  <teleport to="body">
    <div class="app-toasts" aria-live="polite" aria-atomic="false">
      <transition-group name="toast" tag="div">
        <NotificationItem
          v-for="n in notifications"
          :key="n.id"
          :notification="n"
          @close="remove"
        />
      </transition-group>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUIStore } from '@/stores/notification.store'
import NotificationItem from './NotificationItem.vue'

const ui = useUIStore()
const { notifications } = storeToRefs(ui)
const { remove } = ui
</script>

<style scoped>
.app-toasts {
  position: fixed;
  top: 0.75rem;
  right: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  z-index: 40;
  max-width: min(92vw, 420px);
  z-index: 1100;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.18s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
