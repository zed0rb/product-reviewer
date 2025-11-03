<template>
  <form @submit.prevent="onSubmit" novalidate>
    <!-- Name -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Name</label>
      <Field name="name" v-slot="{ field, errorMessage, meta }">
        <input v-bind="field" class="input" type="text" placeholder="Product name" />
        <p class="help is-danger" v-if="meta.touched || submitCount > 0">{{ errorMessage }}</p>
      </Field>
    </div>

    <!-- Category / Sub-category -->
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
      <!-- Gate the schema error until submit -->
      <p class="help is-danger" v-if="submitCount > 0"><ErrorMessage name="category_id" /></p>
    </div>

    <!-- Short description -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Short description</label>
      <Field name="short_description" v-slot="{ field, errorMessage, meta }">
        <input v-bind="field" class="input" type="text" placeholder="Short summary" />
        <p class="help is-danger" v-if="meta.touched || submitCount > 0">{{ errorMessage }}</p>
      </Field>
    </div>

    <!-- Description -->
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Description</label>
      <Field name="description" v-slot="{ field, errorMessage, meta }">
        <textarea v-bind="field" rows="4" class="textarea" placeholder="Full description" />
        <p class="help is-danger" v-if="meta.touched || submitCount > 0">{{ errorMessage }}</p>
      </Field>
    </div>

    <!-- Cover -->
    <FileField
      :label="`Cover image ${isCreate ? '(required)' : '(leave empty to keep existing)'}`"
      accept="image/*"
      :fileName="coverFileName"
      cta="Choose a cover…"
      :fallback="isCreate ? 'No file selected' : 'Keep current'"
      :footnote="!isCreate && product?.cover_image ? product.cover_image : ''"
      @change="onCoverChange"
    >
      <template #error>
        <p class="help is-danger" v-if="submitCount > 0"><ErrorMessage name="cover_image" /></p>
      </template>
    </FileField>

    <!-- Images -->
    <FilesField
      label="Extra images (optional)"
      accept="image/*"
      icon="🖼️"
      cta="Add images…"
      fallback="No new images selected"
      :keptNames="imagesKept"
      :newFiles="imagesNew"
      @add="onAddImages"
      @removeKept="images.removeKept"
      @removeNew="images.removeNew"
    >
      <template #error>
        <p class="help is-danger" v-if="submitCount > 0"><ErrorMessage name="images" /></p>
      </template>
    </FilesField>

    <!-- PDFs -->
    <FilesField
      label="Additional files (PDF only)"
      accept="application/pdf"
      icon="📄"
      cta="Add PDFs…"
      fallback="No new PDFs selected"
      :keptNames="filesKept"
      :newFiles="filesNew"
      @add="onAddFiles"
      @removeKept="files.removeKept"
      @removeNew="files.removeNew"
    >
      <template #error>
        <p class="help is-danger" v-if="submitCount > 0"><ErrorMessage name="files" /></p>
      </template>
    </FilesField>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button class="button is-primary" type="submit" :class="{ 'is-loading': isSubmitting }">
        {{ isCreate ? 'Create' : 'Update' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Field, ErrorMessage, useForm } from 'vee-validate'
import CategoryFilter from '@/components/products/CategoryFilter.vue'
import FileField from '@/components/forms/FileField.vue'
import FilesField from '@/components/forms/FilesField.vue'
import type { Product } from '@/types/products'
import { useCategories } from '@/composables/useCategories'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'
import { useProductAssets } from '@/composables/useProductAssets'
import {
  createProductSchema,
  updateProductSchema,
  type ProductCreateValues,
  type ProductUpdateValues,
} from '@/validation/productSchemas'

const MAX_IMAGES = 5

const props = withDefaults(defineProps<{
  mode: 'create' | 'update'
  product?: Product | null
}>(), { mode: 'create', product: null })

const emit = defineEmits<{ (e: 'submit', data: FormData): void; (e: 'cancel'): void }>()
const isCreate = computed(() => props.mode === 'create')

const cats = useCategories()
const categories = cats.categories
const catsError = computed(() => cats.error.value || '')
onMounted(async () => {
  if (!categories.value.length) { try { await cats.fetchAll() } catch { /* surfaced via catsError */ } }
})

type Values = (ProductCreateValues & ProductUpdateValues) & {
  cover_image?: FileList | undefined
  images?: FileList | undefined
  files?: FileList | undefined
}

const {
  handleSubmit,
  setFieldValue,
  setFieldError,
  validateField,
  values,
  isSubmitting,
  submitCount,          // <-- used to gate error rendering
} = useForm<Values>({
  validationSchema: computed(() => (isCreate.value ? createProductSchema : updateProductSchema)),
  validateOnMount: false,  // <-- don't show errors on first render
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

/* Adapters to avoid TS variance issues with vee-validate generics */
const setAnyFieldValue = (name: string, value: unknown, shouldValidate?: boolean) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFieldValue(name as any, value as any, shouldValidate as any)
const setAnyFieldError = (name: string, message: string) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFieldError(name as any, message as any)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const validateAnyField = (name: string) => validateField(name as any)

const subcats = computed(() => cats.subcatsOf(values.category_id))
function onPickCategory(id: string) {
  setAnyFieldValue('category_id', id, true)
  setAnyFieldValue('sub_category_id', '', true)
}
function onPickSubcategory(id: string) {
  if (id && !subcats.value.some(s => s.id === id)) {
    setAnyFieldValue('sub_category_id', '', true)
  } else {
    setAnyFieldValue('sub_category_id', id, true)
  }
}

const images = useProductAssets(props.product?.images ?? [], 'images', {
  max: MAX_IMAGES,
  setFieldValue: setAnyFieldValue,
  setFieldError: setAnyFieldError,
  validateField: validateAnyField,
})
const files = useProductAssets(props.product?.files ?? [], 'files', {
  setFieldValue: setAnyFieldValue,
  setFieldError: setAnyFieldError,
  validateField: validateAnyField,
})

const imagesKept = computed(() => images.kept.value)
const imagesNew  = computed(() => images.added.value)
const filesKept  = computed(() => files.kept.value)
const filesNew   = computed(() => files.added.value)

const coverFileName = computed(() => values.cover_image?.item(0)?.name ?? '')
function onCoverChange(fl?: FileList) {
  setAnyFieldValue('cover_image', fl)
  void validateAnyField('cover_image')
}

function onAddImages(list?: FileList) { images.add(list) }
function onAddFiles(list?: FileList) { files.add(list) }

function makeFormData(v: Values): FormData {
  const fd = new FormData()
  fd.set('name', v.name.trim())
  fd.set('category_id', v.category_id)
  fd.set('short_description', v.short_description.trim())
  fd.set('description', v.description.trim())

  const cover = v.cover_image?.item(0)
  if (cover) fd.set('cover_image', cover, cover.name)

  if (isCreate.value) {
    if (v.sub_category_id) fd.set('sub_category_id', v.sub_category_id)

    // Use accumulated new files gathered via the composable
    imagesNew.value.forEach(f => fd.append('images', f, f.name))
    filesNew.value.forEach(f => fd.append('files', f, f.name))
  } else {
    // send empty to clear relation
    fd.set('sub_category_id', v.sub_category_id ?? '')

    if (imagesKept.value.length === 0 && imagesNew.value.length === 0) fd.append('images', '')
    else {
      imagesKept.value.forEach(n => fd.append('images', n))
      imagesNew.value.forEach(f => fd.append('images', f, f.name))
    }

    if (filesKept.value.length === 0 && filesNew.value.length === 0) fd.append('files', '')
    else {
      filesKept.value.forEach(n => fd.append('files', n))
      filesNew.value.forEach(f => fd.append('files', f, f.name))
    }
  }
  return fd
}

const mapPocketBaseErrors = usePBErrorMapping((f, m) => setAnyFieldError(f, m))
defineExpose({ mapPocketBaseErrors })

const onSubmit = handleSubmit((vals: Values) => {
  emit('submit', makeFormData(vals))
})
</script>

<style scoped>
.tag .delete { margin-left: .25rem; }
</style>
