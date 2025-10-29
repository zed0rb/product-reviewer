<template>
  <div class="field">
    <label v-if="label" class="label is-size-7 has-text-weight-normal">{{ label }}</label>
    <div class="control has-icons-left">
      <Field
        :name="name"
        :type="type"
        class="input"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
      />
      <span v-if="$slots.left" class="icon is-small is-left">
        <slot name="left" />
      </span>
    </div>
    <p class="help is-danger"><ErrorMessage :name="name" /></p>
  </div>
</template>

<script setup lang="ts">
import { Field, ErrorMessage } from 'vee-validate'

withDefaults(defineProps<{
  name: string
  label?: string
  type?: string
  placeholder?: string
  autocomplete?: string
}>(), {
  type: 'text',
  placeholder: '',
  autocomplete: 'off',
})
</script>