<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Name</label>
      <Field name="name" class="input" type="text" placeholder="Category name" />
      <p class="help is-danger"><ErrorMessage name="name" /></p>
    </div>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button class="button is-primary" type="submit" :class="{ 'is-loading': isSubmitting }">
        {{ mode === 'create' ? 'Add' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { Field, ErrorMessage, useForm } from 'vee-validate'
import * as yup from 'yup'

const props = withDefaults(
  defineProps<{
    mode?: 'create' | 'update'
    initial?: Partial<{ name: string }>
  }>(),
  { mode: 'create', initial: () => ({}) },
)

const emit = defineEmits<{ (e: 'submit', v: { name: string }): void; (e: 'cancel'): void }>()

const schema = yup.object({
  name: yup.string().trim().required('Name is required').max(64, 'Max 64 characters'),
})

const { handleSubmit, isSubmitting, setFieldError } = useForm<{ name: string }>({
  validationSchema: schema,
  initialValues: { name: props.initial?.name ?? '' },
})

defineExpose({ setFieldError }) // <-- expose for parent error mapping

const onSubmit = handleSubmit((v) => emit('submit', { name: v.name.trim() }))
</script>
