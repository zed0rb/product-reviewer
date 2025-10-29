<!-- ui/UiModal-->
<template>
  <div
    class="modal"
    :class="{ 'is-active': open }"
    role="dialog"
    aria-modal="true"
    :aria-label="title || 'Dialog'"
  >
    <div class="modal-background" @click="$emit('update:open', false)"></div>
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">{{ title }}</p>
        <button class="delete" aria-label="Close" @click="$emit('update:open', false)"></button>
      </header>
      <section class="modal-card-body">
        <slot />
      </section>
      <footer class="modal-card-foot">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ open: boolean; title?: string }>()
defineEmits<{ (e: 'update:open', v: boolean): void }>()
</script>