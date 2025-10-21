<!-- src/components/ui/SearchBar.vue -->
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
        @keyup.enter="onSubmit"
      />
    </div>
    <div class="control">
      <button class="button" type="button" :disabled="!modelValue" @click="onClear">Clear</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watchEffect, ref } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string
  debounceMs?: number
  placeholder?: string
}>(), {
  debounceMs: 300,
  placeholder: 'Search…',
})

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'input-debounced', v: string): void
  (e: 'submit', v: string): void
  (e: 'clear'): void
}>()

let t: number | undefined
const latest = ref(props.modelValue)

function scheduleDebounce() {
  window.clearTimeout(t)
  t = window.setTimeout(() => emit('input-debounced', latest.value), props.debounceMs)
}

function onInput(e: Event) {
  const v = (e.target as HTMLInputElement).value
  latest.value = v
  emit('update:modelValue', v)
  scheduleDebounce() // debounce while typing
}

function onSubmit() {
  window.clearTimeout(t) // immediate search on Enter
  emit('submit', latest.value)
}

function onClear() {
  window.clearTimeout(t)
  latest.value = ''
  emit('update:modelValue', '')
  emit('clear')
  emit('input-debounced', '') // trigger refresh with empty query
}

watchEffect(() => { latest.value = props.modelValue })

onBeforeUnmount(() => window.clearTimeout(t))
</script>
