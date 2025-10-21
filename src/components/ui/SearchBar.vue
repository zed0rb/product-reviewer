<template>
  <div class="field has-addons">
    <div class="control is-expanded">
      <input
        class="input"
        type="search"
        :placeholder="placeholder"
        :value="modelValue"
        autocomplete="off"
        @input="onInput"
      />
    </div>
    <div class="control">
      <button class="button" type="button" :disabled="!modelValue" @click="onClear">Clear</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'clear'): void
}>()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}

function onClear() {
  emit('update:modelValue', '')
  emit('clear')
}
</script>
