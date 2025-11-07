<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">New email</label>
      <input
        v-model.trim="email"
        class="input"
        type="email"
        placeholder="name@example.com"
        autocomplete="email"
      />
      <p class="help is-danger" v-if="submitTried && !validFormat">Enter a valid email.</p>
    </div>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button class="button is-primary" type="submit">Request change</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{ initial?: string }>()
const emit = defineEmits<{ (e: 'submit', email: string): void; (e: 'cancel'): void }>()
const email = ref(props.initial ?? '')
const submitTried = ref(false)
const validFormat = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value))

function onSubmit() {
  submitTried.value = true
  if (!validFormat.value) return
  emit('submit', email.value)
}
</script>
