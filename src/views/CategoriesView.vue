<template>
  <section class="section">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
      <h1 class="title">Categories</h1>
      <div class="buttons" v-if="auth.isAdmin">
        <button class="button is-primary" type="button" @click="openCreateCategory">
          + New Category
        </button>
        <button class="button" type="button" @click="openCreateSubcategory">
          + New Sub-category
        </button>
      </div>
    </div>

    <AsyncBlock
      :loading="cats.loading.value || counts.loading.value"
      :error="cats.error.value || null"
      title="Failed to load categories"
      :onRetry="refreshAll"
    >
      <div class="columns">
        <div class="column">
          <CategoriesTable
            :items="categories"
            :counts="catCounts"
            :can-manage="auth.isAdmin"
            @edit="openEditCategory"
            @delete="openDeleteCategory"
          />
        </div>

        <div class="column">
          <SubcategoriesTable
            :items="subcategories"
            :counts="subCounts"
            :can-manage="auth.isAdmin"
            :cat-name-by-id="catNameById"
            @edit="openEditSubcategory"
            @delete="openDeleteSubcategory"
          />
        </div>
      </div>
    </AsyncBlock>

    <UiModal
      v-model:open="showCategoryForm"
      :title="catMode === 'create' ? 'Create category' : 'Update category'"
    >
      <CategoryForm
        ref="catFormRef"
        :mode="catMode"
        :initial="catInitial"
        @submit="(v) => catSubmit(v, refreshAll)"
        @cancel="showCategoryForm = false"
      />
    </UiModal>

    <UiModal v-model:open="showCatDelete" title="Delete category">
      <DeleteConfirm
        :name="String(catInitial.name || '')"
        @confirm="() => catConfirmDelete(refreshAll)"
        @cancel="showCatDelete = false"
      />
    </UiModal>

    <UiModal
      v-model:open="showSubForm"
      :title="subMode === 'create' ? 'Create sub-category' : 'Update sub-category'"
    >
      <SubcategoryForm
        ref="subFormRef"
        :mode="subMode"
        :categories="categories"
        :initial="subInitial"
        @submit="(v) => subSubmit(v, refreshAll)"
        @cancel="showSubForm = false"
      />
    </UiModal>

    <UiModal v-model:open="showSubDelete" title="Delete sub-category">
      <DeleteConfirm
        :name="String(subInitial.name || '')"
        @confirm="() => subConfirmDelete(refreshAll)"
        @cancel="showSubDelete = false"
      />
    </UiModal>
  </section>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import UiModal from '@/components/ui/UiModal.vue'
import DeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import CategoryForm from '@/components/categories/CategoryForm.vue'
import SubcategoryForm from '@/components/categories/SubcategoryForm.vue'
import CategoriesTable from '@/components/categories/CategoriesTable.vue'
import SubcategoriesTable from '@/components/categories/SubcategoriesTable.vue'

import { useAuthStore } from '@/stores/auth.store'
import { useCategories } from '@/composables/useCategories'
import { useNotifications } from '@/composables/useNotifications'
import { useCategoryCounts } from '@/composables/useCategoryCounts'
import { useCategoryModals } from '@/composables/useCategoryModals'
import { useSubcategoryModals } from '@/composables/useSubcategoryModals'
import type { Category } from '@/types/categories'

const router = useRouter()
const auth = useAuthStore()
if (!auth.isAdmin) router.replace({ name: 'products' })

const cats = useCategories()
const categories = cats.categories
const subcategories = cats.subcategories

const counts = useCategoryCounts()
const catCounts = counts.catCounts
const subCounts = counts.subCounts

const {
  showForm: showCategoryForm,
  showDelete: showCatDelete,
  mode: catMode,
  initial: catInitial,
  setFieldErrorRef: catSetFieldErrorRef,
  submit: catSubmit,
  confirmDelete: catConfirmDelete,
} = useCategoryModals()

const {
  showForm: showSubForm,
  showDelete: showSubDelete,
  mode: subMode,
  initial: subInitial,
  setFieldErrorRef: subSetFieldErrorRef,
  submit: subSubmit,
  confirmDelete: subConfirmDelete,
} = useSubcategoryModals()

type ExposedSetFieldError = { setFieldError: (field: string, msg: string) => void }
const catFormRef = ref<ExposedSetFieldError | null>(null)
const subFormRef = ref<ExposedSetFieldError | null>(null)
watch(catFormRef, (inst) => { catSetFieldErrorRef.value = inst?.setFieldError ?? null })
watch(subFormRef, (inst) => { subSetFieldErrorRef.value = inst?.setFieldError ?? null })

function catNameById(id: string): string {
  const found = categories.value.find((c: Category) => c.id === id)
  return found?.name ?? '—'
}

function openCreateCategory() {
  catMode.value = 'create'
  catInitial.value = {}
  showCategoryForm.value = true
}
function openEditCategory(c: Category) {
  catMode.value = 'update'
  catInitial.value = { id: c.id, name: c.name }
  showCategoryForm.value = true
}
function openDeleteCategory(c: Category) {
  catInitial.value = { id: c.id, name: c.name }
  showCatDelete.value = true
}
function openCreateSubcategory() {
  subMode.value = 'create'
  subInitial.value = {}
  showSubForm.value = true
}
function openEditSubcategory(s: { id: string; name: string; category_id: string }) {
  subMode.value = 'update'
  subInitial.value = { id: s.id, name: s.name, category_id: s.category_id }
  showSubForm.value = true
}
function openDeleteSubcategory(s: { id: string; name: string }) {
  subInitial.value = { id: s.id, name: s.name }
  showSubDelete.value = true
}

const { error: notifyError } = useNotifications()

async function fetchAll(force = false) {
  try {
    await cats.fetchAll(force)
  } catch (e) {
    notifyError((e as Error).message || 'Failed to load categories')
  }
}

async function refreshAll() {
  await fetchAll(true)
  await counts.load(categories.value, subcategories.value)
}

onMounted(refreshAll)
</script>
