<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Name</label>
      <Field name="name" class="input" type="text" placeholder="Sub-category name" />
      <p class="help is-danger"><ErrorMessage name="name" /></p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Category</label>
      <div class="select is-fullwidth">
        <Field as="select" name="category_id">
          <option value="">Select a category</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </Field>
      </div>
      <p class="help is-danger"><ErrorMessage name="category_id" /></p>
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
import type { Category } from '@/types/categories'

const props = withDefaults(
  defineProps<{
    mode?: 'create' | 'update'
    categories: Category[]
    initial?: Partial<{ name: string; category_id: string }>
  }>(),
  { mode: 'create', initial: () => ({}) },
)

const emit = defineEmits<{
  (e: 'submit', v: { name: string; category_id: string }): void
  (e: 'cancel'): void
}>()

const schema = yup.object({
  name: yup.string().trim().required('Name is required').max(32, 'Max 32 characters'),
  category_id: yup.string().trim().required('Category is required'),
})

const { handleSubmit, isSubmitting, setFieldError } = useForm<{
  name: string
  category_id: string
}>({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    category_id: props.initial?.category_id ?? '',
  },
})

defineExpose({ setFieldError }) // <-- expose for parent error mapping

const onSubmit = handleSubmit((v) =>
  emit('submit', { name: v.name.trim(), category_id: v.category_id }),
)
</script>
