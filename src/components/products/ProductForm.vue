<template>
  <form @submit.prevent="onSubmit" novalidate>
    <!-- Name -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Name</label>
      <Field name="name" class="input" type="text" placeholder="Product name" />
      <p class="help is-danger"><ErrorMessage name="name" /></p>
    </div>

    <!-- Category & Sub-category -->
    <div class="columns is-multiline">
      <div class="column is-6">
        <label class="label is-size-7 has-text-weight-normal">Category</label>
        <div class="select is-fullwidth">
          <Field as="select" name="category_id" :disabled="catsLoading">
            <option value="" disabled v-if="catsLoading">Loading categories…</option>
            <option value="" v-else>Select category</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </Field>
        </div>
        <p class="help is-danger"><ErrorMessage name="category_id" /></p>
      </div>

      <div class="column is-6">
        <label class="label is-size-7 has-text-weight-normal">Sub-category (optional)</label>
        <div class="select is-fullwidth">
          <Field as="select" name="sub_category_id" :disabled="catsLoading || !subcats.length">
            <option value="">—</option>
            <option v-for="s in subcats" :key="s.id" :value="s.id">{{ s.name }}</option>
          </Field>
        </div>
      </div>
    </div>

    <!-- Short description -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Short description</label>
      <Field name="short_description" class="input" type="text" placeholder="Short summary" />
      <p class="help is-danger"><ErrorMessage name="short_description" /></p>
    </div>

    <!-- Description -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Description</label>
      <Field
        as="textarea"
        rows="4"
        name="description"
        class="textarea"
        placeholder="Full description"
      />
      <p class="help is-danger"><ErrorMessage name="description" /></p>
    </div>

    <!-- Cover -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">
        Cover image {{ isCreate ? '(required)' : '(leave empty to keep existing)' }}
      </label>
      <div class="file has-name is-fullwidth">
        <label class="file-label">
          <input
            class="file-input"
            name="cover_image"
            type="file"
            :accept="ACCEPT_IMAGES"
            @change="onFile('cover_image', $event)"
          />
          <span class="file-cta"><span class="file-label">Choose cover…</span></span>
          <span class="file-name">{{
            values.cover_image?.item(0)?.name || 'No file selected'
          }}</span>
        </label>
      </div>
      <ErrorMessage name="cover_image" v-slot="{ message }">
        <p v-if="submitCount > 0 || coverTouched" class="help is-danger">{{ message }}</p>
      </ErrorMessage>
    </div>

    <!-- Extra images -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Extra images (optional)</label>
      <div class="file has-name is-fullwidth">
        <label class="file-label">
          <input
            class="file-input"
            name="images"
            type="file"
            :accept="ACCEPT_IMAGES"
            multiple
            @change="onFile('images', $event)"
          />
          <span class="file-cta"><span class="file-label">Choose images…</span></span>
          <span class="file-name">{{
            values.images?.length ? `${values.images.length} file(s) selected` : 'No files selected'
          }}</span>
        </label>
      </div>
      <p class="help is-danger"><ErrorMessage name="images" /></p>
    </div>

    <!-- PDFs -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Additional files (PDF only)</label>
      <div class="file has-name is-fullwidth">
        <label class="file-label">
          <input
            class="file-input"
            name="files"
            type="file"
            :accept="ACCEPT_PDFS"
            multiple
            @change="onFile('files', $event)"
          />
          <span class="file-cta"><span class="file-label">Choose PDFs…</span></span>
          <span class="file-name">{{
            values.files?.length ? `${values.files.length} file(s) selected` : 'No files selected'
          }}</span>
        </label>
      </div>
      <p class="help is-danger"><ErrorMessage name="files" /></p>
    </div>

    <!-- Actions -->
    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button
        class="button is-primary"
        type="submit"
        :class="{ 'is-loading': isSubmitting }"
        :disabled="isSubmitting || isValidating"
      >
        {{ isCreate ? 'Create' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { Field, ErrorMessage, useForm } from 'vee-validate'
import type { Product } from '@/types/products'
import { useCategories } from '@/composables/useCategories'
import {
  createProductSchema,
  updateProductSchema,
  type ProductCreateValues,
  type ProductUpdateValues,
} from '@/validation/productSchemas'

const props = withDefaults(defineProps<{ mode: 'create' | 'update'; product?: Product | null }>(), {
  mode: 'create',
  product: null,
})
const isCreate = computed(() => props.mode === 'create')

const ACCEPT_IMAGES = 'image/png,image/vnd.mozilla.apng,image/jpeg,image/webp,image/svg+xml'
const ACCEPT_PDFS = 'application/pdf'

const cats = useCategories()
const categories = cats.categories
const catsLoading = computed(() => cats.loading.value)

type Values = ProductCreateValues & ProductUpdateValues
type FileField = 'cover_image' | 'images' | 'files'

const {
  handleSubmit,
  setFieldValue,
  validateField,
  values,
  isSubmitting,
  isValidating,
  submitCount,
} = useForm<Values>({
  validationSchema: computed(() => (isCreate.value ? createProductSchema : updateProductSchema)),
  initialValues: {
    name: props.product?.name ?? '',
    category_id: props.product?.category_id ?? '',
    sub_category_id: props.product?.sub_category_id ?? '',
    short_description: props.product?.short_description ?? '',
    description: props.product?.description ?? '',
    cover_image: undefined as unknown as FileList | undefined,
    images: undefined as unknown as FileList | undefined,
    files: undefined as unknown as FileList | undefined,
  },
})

const subcats = computed(() => cats.subcatsOf(values.category_id))

watch(
  () => values.category_id,
  () => {
    setFieldValue('sub_category_id', '')
  },
)

let coverTouched = false
function onFile(field: FileField, e: Event) {
  const fl = (e.target as HTMLInputElement).files ?? undefined
  setFieldValue(field, fl as never)
  if (field === 'cover_image') coverTouched = true
  void validateField(field)
}

onMounted(async () => {
  if (!categories.value.length && !cats.loading.value) {
    try {
      await cats.fetchAll()
    } catch {
      /* leave selects disabled; Async UI shows parent errors */
    }
  }
})

function makeFormData(v: Values): FormData {
  const fd = new FormData()
  fd.set('name', v.name.trim())
  fd.set('category_id', v.category_id)
  if (v.sub_category_id) fd.set('sub_category_id', v.sub_category_id)
  fd.set('short_description', v.short_description.trim())
  fd.set('description', v.description.trim())
  const cover = v.cover_image?.item(0)
  if (cover) fd.set('cover_image', cover)
  if (v.images?.length) Array.from(v.images).forEach((f) => fd.append('images', f))
  if (v.files?.length) Array.from(v.files).forEach((f) => fd.append('files', f))
  return fd
}

const emit = defineEmits<{ (e: 'submit', data: FormData): void; (e: 'cancel'): void }>()
const onSubmit = handleSubmit((vals) => emit('submit', makeFormData(vals)))
</script>
