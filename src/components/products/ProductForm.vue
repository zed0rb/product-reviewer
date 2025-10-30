<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Name</label>
      <Field name="name" class="input" type="text" placeholder="Product name" />
      <p class="help is-danger"><ErrorMessage name="name" /></p>
    </div>

    <div class="field">
      <CategoryFilter
        :categories="categories"
        :subcats="subcats"
        :categoryId="values.category_id"
        :subcategoryId="values.sub_category_id ?? ''"
        @update:categoryId="onPickCategory"
        @update:subcategoryId="onPickSubcategory"
      />
      <p v-if="catsError" class="help is-danger mt-1">{{ catsError }}</p>
      <p class="help is-danger"><ErrorMessage name="category_id" /></p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Short description</label>
      <Field name="short_description" class="input" type="text" placeholder="Short summary" />
      <p class="help is-danger"><ErrorMessage name="short_description" /></p>
    </div>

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

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">
        Cover image {{ isCreate ? '(required)' : '(leave empty to keep existing)' }}
      </label>
      <div class="file has-name is-fullwidth">
        <label class="file-label">
          <input class="file-input" type="file" accept="image/*" @change="onCoverChange" />
          <span class="file-cta"
            ><span class="file-icon">📁</span><span class="file-label">Choose a cover…</span></span
          >
          <span class="file-name">{{
            coverFileName || (isCreate ? 'No file selected' : 'Keep current')
          }}</span>
        </label>
      </div>
      <p class="help is-danger"><ErrorMessage name="cover_image" /></p>
      <p v-if="!isCreate && product?.cover_image" class="help">
        Current: <code>{{ product.cover_image }}</code>
      </p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Extra images (optional)</label>

      <div v-if="!isCreate && keptImages.length" class="tags mb-2">
        <span v-for="(img, i) in keptImages" :key="`keep-${i}`" class="tag is-light is-medium">
          <span class="mr-1">{{ img }}</span>
          <button class="delete" type="button" @click="removeKeptImage(i)" />
        </span>
      </div>

      <div v-if="newImages.length" class="tags mb-2">
        <span v-for="(f, i) in newImages" :key="`new-${i}`" class="tag is-info is-light is-medium">
          <span class="mr-1">{{ f.name }}</span>
          <button class="delete" type="button" @click="removeNewImage(i)" />
        </span>
      </div>

      <div class="file has-name is-fullwidth">
        <label class="file-label">
          <input class="file-input" type="file" accept="image/*" multiple @change="onAddImages" />
          <span class="file-cta"
            ><span class="file-icon">🖼️</span><span class="file-label">Add images…</span></span
          >
          <span class="file-name">{{
            newImages.length ? `${newImages.length} new selected` : 'No new images selected'
          }}</span>
        </label>
      </div>
      <p class="help is-danger"><ErrorMessage name="images" /></p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Additional files (PDF only)</label>

      <div v-if="!isCreate && keptFiles.length" class="tags mb-2">
        <span v-for="(file, i) in keptFiles" :key="`keepf-${i}`" class="tag is-light is-medium">
          <span class="mr-1">{{ file }}</span>
          <button class="delete" type="button" @click="removeKeptFile(i)" />
        </span>
      </div>

      <div v-if="newFiles.length" class="tags mb-2">
        <span v-for="(f, i) in newFiles" :key="`newf-${i}`" class="tag is-info is-light is-medium">
          <span class="mr-1">{{ f.name }}</span>
          <button class="delete" type="button" @click="removeNewFile(i)" />
        </span>
      </div>

      <div class="file has-name is-fullwidth">
        <label class="file-label">
          <input
            class="file-input"
            type="file"
            accept="application/pdf"
            multiple
            @change="onAddFiles"
          />
          <span class="file-cta"
            ><span class="file-icon">📄</span><span class="file-label">Add PDFs…</span></span
          >
          <span class="file-name">{{
            newFiles.length
              ? `${newFiles.length} PDF${newFiles.length > 1 ? 's' : ''} selected`
              : 'No new PDFs selected'
          }}</span>
        </label>
      </div>
      <p class="help is-danger"><ErrorMessage name="files" /></p>
    </div>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button class="button is-primary" type="submit" :class="{ 'is-loading': isSubmitting }">
        {{ isCreate ? 'Create' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { Field, ErrorMessage, useForm } from 'vee-validate'
import CategoryFilter from '@/components/products/CategoryFilter.vue'
import type { Product } from '@/types/products'
import { useCategories } from '@/composables/useCategories'
import {
  createProductSchema,
  updateProductSchema,
  type ProductCreateValues,
  type ProductUpdateValues,
} from '@/validation/productSchemas'

const MAX_IMAGES = 5

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'update'
    product?: Product | null
  }>(),
  { mode: 'create', product: null },
)

const emit = defineEmits<{ (e: 'submit', data: FormData): void; (e: 'cancel'): void }>()
const isCreate = computed(() => props.mode === 'create')

const cats = useCategories()
const categories = cats.categories
const catsError = computed(() => cats.error.value || '')

onMounted(async () => {
  if (!categories.value.length) {
    try {
      await cats.fetchAll()
    } catch {
      /* surface via catsError */
    }
  }
})

type Values = (ProductCreateValues & ProductUpdateValues) & {
  cover_image?: FileList | undefined
  images?: FileList | undefined
  files?: FileList | undefined
}

const { handleSubmit, setFieldValue, setFieldError, values, isSubmitting, validateField } =
  useForm<Values>({
    validationSchema: computed(() => (isCreate.value ? createProductSchema : updateProductSchema)),
    initialValues: {
      name: props.product?.name ?? '',
      category_id: props.product?.category_id ?? '',
      sub_category_id: props.product?.sub_category_id ?? '',
      short_description: props.product?.short_description ?? '',
      description: props.product?.description ?? '',
      cover_image: undefined,
      images: undefined,
      files: undefined,
    },
  })

const subcats = computed(() => cats.subcatsOf(values.category_id))

function onPickCategory(id: string) {
  setFieldValue('category_id', id, true)
  // why: force-clear subcat immediately whenever category changes
  setFieldValue('sub_category_id', '', true)
}

function onPickSubcategory(id: string) {
  if (id && !subcats.value.some((s) => s.id === id)) {
    setFieldValue('sub_category_id', '', true)
  } else {
    setFieldValue('sub_category_id', id, true)
  }
}

const keptImages = ref<string[]>(props.product?.images ?? [])
const newImages = ref<File[]>([])
const keptFiles = ref<string[]>(props.product?.files ?? [])
const newFiles = ref<File[]>([])

const coverFileName = computed(() => values.cover_image?.item(0)?.name ?? '')
function onCoverChange(e: Event) {
  const fl = (e.target as HTMLInputElement).files ?? undefined
  setFieldValue('cover_image', fl)
  void validateField('cover_image')
}

function onAddImages(e: Event) {
  const list = (e.target as HTMLInputElement).files ?? undefined
  if (!list?.length) return
  const remain = MAX_IMAGES - keptImages.value.length - newImages.value.length
  if (remain <= 0) {
    setFieldError('images', `You can upload up to ${MAX_IMAGES} images.`)
    ;(e.target as HTMLInputElement).value = ''
    return
  }
  const toAdd = Array.from(list).slice(0, remain)
  if (toAdd.length < list.length)
    setFieldError('images', `You can upload up to ${MAX_IMAGES} images.`)
  toAdd.forEach((f) => newImages.value.push(f))
  setFieldValue('images', list)
  void validateField('images')
  ;(e.target as HTMLInputElement).value = ''
}
function removeKeptImage(i: number) {
  keptImages.value.splice(i, 1)
}
function removeNewImage(i: number) {
  newImages.value.splice(i, 1)
}

function onAddFiles(e: Event) {
  const list = (e.target as HTMLInputElement).files ?? undefined
  if (!list?.length) return
  Array.from(list).forEach((f) => newFiles.value.push(f))
  setFieldValue('files', list)
  void validateField('files')
  ;(e.target as HTMLInputElement).value = ''
}
function removeKeptFile(i: number) {
  keptFiles.value.splice(i, 1)
}
function removeNewFile(i: number) {
  newFiles.value.splice(i, 1)
}

function makeFormData(v: Values): FormData {
  const fd = new FormData()

  fd.set('name', v.name.trim())
  fd.set('category_id', v.category_id)
  fd.set('short_description', v.short_description.trim())
  fd.set('description', v.description.trim())

  const cover = v.cover_image?.item(0)
  if (cover) fd.set('cover_image', cover, cover.name)

  // === sub-category handling ===
  if (isCreate.value) {
    if (v.sub_category_id) fd.set('sub_category_id', v.sub_category_id)
  } else {
    // empty string clears relation in PB
    fd.set('sub_category_id', v.sub_category_id ?? '')
  }

  if (isCreate.value) {
    Array.from(v.images ?? []).forEach((f) => fd.append('images', f, f.name))
    Array.from(v.files ?? []).forEach((f) => fd.append('files', f, f.name))
  } else {
    if (keptImages.value.length === 0 && newImages.value.length === 0) fd.append('images', '')
    else {
      keptImages.value.forEach((name) => fd.append('images', name))
      newImages.value.forEach((file) => fd.append('images', file, file.name))
    }

    if (keptFiles.value.length === 0 && newFiles.value.length === 0) fd.append('files', '')
    else {
      keptFiles.value.forEach((name) => fd.append('files', name))
      newFiles.value.forEach((file) => fd.append('files', file, file.name))
    }
  }

  return fd
}

function mapPocketBaseErrors(err: unknown): string | undefined {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const payload = (err as any)?.response?.data as
    | { message?: string; data?: Record<string, { message?: string; code?: string }> }
    | undefined
  const data = payload?.data ?? {}
  const lower = (s?: string) => (s ?? '').toLowerCase()

  const friendly = (field: keyof Values, msg?: string, code?: string): string | undefined => {
    const m = lower(msg),
      c = lower(code)
    if (field === 'images' || field === 'files') {
      if (m.includes('max') || c.includes('max'))
        return field === 'images' ? 'You can upload up to 5 images.' : 'Too many files uploaded.'
      if (m.includes('mime') || m.includes('type'))
        return field === 'files' ? 'Only PDF files are allowed.' : 'Only image files are allowed.'
      if (m.includes('size') || m.includes('exceed'))
        return field === 'files' ? 'Each PDF must be ≤ 10MB.' : 'Each image must be ≤ 5MB.'
    }
    if (field === 'cover_image') {
      if (m.includes('mime') || m.includes('type')) return 'Cover must be an image.'
      if (m.includes('required')) return 'Cover image is required.'
      if (m.includes('size') || m.includes('exceed')) return 'Cover image must be ≤ 5MB.'
    }
    if (field === 'name' && m.includes('unique')) return 'This name is already used.'
    return msg
  }

  ;(
    [
      'name',
      'category_id',
      'sub_category_id',
      'short_description',
      'description',
      'cover_image',
      'images',
      'files',
    ] as (keyof Values)[]
  ).forEach((k) => {
    const f = data[k as string]
    const nice = friendly(k, f?.message, f?.code)
    if (nice) setFieldError(k, nice)
  })

  const anyField = Object.keys(data).length > 0
  return anyField ? 'Please fix the highlighted fields and try again.' : payload?.message
}
defineExpose({ mapPocketBaseErrors })

const onSubmit = handleSubmit((vals: Values) => {
  emit('submit', makeFormData(vals))
})
</script>

<style scoped>
.tag .delete {
  margin-left: 0.25rem;
}
</style>
