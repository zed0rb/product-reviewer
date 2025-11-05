<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Rating</label>
      <div class="control">
        <div class="rating-input" role="radiogroup" aria-label="Rating">
          <label v-for="n in 5" :key="n" class="radio mr-2">
            <input type="radio" name="evualation" :value="n" :checked="values.evualation === n" @change="onPick(n)" />
            <span>{{ '★'.repeat(n) }}</span>
          </label>
        </div>
      </div>
      <p class="help is-danger"><ErrorMessage name="evualation" /></p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">
        Review <span class="has-text-grey is-size-7">({{ left }}/5000)</span>
      </label>
      <Field
        as="textarea"
        rows="6"
        name="review"
        class="textarea"
        placeholder="Share your experience…"
      />
      <p class="help is-danger"><ErrorMessage name="review" /></p>
    </div>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button class="button is-primary" type="submit" :class="{ 'is-loading': isSubmitting }">
        {{ isCreate ? 'Submit' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Field, ErrorMessage, useForm } from 'vee-validate'
import { reviewSchema, type ReviewFormValues } from '@/validation/reviewSchemas'

const props = withDefaults(defineProps<{
  mode: 'create'|'update'
  initial?: Partial<ReviewFormValues>
}>(), { mode: 'create', initial: () => ({}) })

const emit = defineEmits<{ (e: 'submit', v: ReviewFormValues): void; (e: 'cancel'): void }>()
const isCreate = computed(() => props.mode === 'create')

const { handleSubmit, values, isSubmitting, setFieldValue } = useForm<ReviewFormValues>({
  validationSchema: reviewSchema,
  initialValues: {
    evualation: props.initial?.evualation ?? 5,
    review: props.initial?.review ?? '',
  },
})

function onPick(n: number) { setFieldValue('evualation', n, true) }
const onSubmit = handleSubmit((vals) => emit('submit', vals))

const left = computed(() => Math.max(0, 5000 - (values.review?.length ?? 0)))
</script>

<style scoped>
.rating-input input { margin-right: .25rem; }
</style>