<!-- src/views/CategoriesView.vue -->
<template>
  <section class="section">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
      <h1 class="title">Categories</h1>
      <div class="buttons" v-if="auth.isAdmin">
        <button class="button is-primary" type="button" @click="openCreateCategory">+ New Category</button>
        <button class="button" type="button" @click="openCreateSubcategory">+ New Sub-category</button>
      </div>
    </div>

    <AsyncBlock
      :loading="loading || countsLoading"
      :error="errMsg || null"
      title="Failed to load categories"
      :onRetry="onRetry"
    >
      <div class="columns">
        <!-- Categories -->
        <div class="column">
          <div class="box">
            <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
              <p class="title is-6">Categories</p>
              <button class="button is-small" type="button" @click="onRetry">Refresh</button>
            </div>

            <div v-if="!categories.length" class="has-text-grey">No categories yet.</div>

            <table v-else class="table is-fullwidth is-striped is-hoverable">
              <thead>
                <tr>
                  <th>Name</th>
                  <th class="has-text-right">Products</th>
                  <th class="has-text-right" v-if="auth.isAdmin">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in categories" :key="c.id">
                  <td>{{ c.name }}</td>
                  <td class="has-text-right">{{ catCounts[c.id] ?? 0 }}</td>
                  <td class="has-text-right" v-if="auth.isAdmin">
                    <div class="buttons is-right">
                      <button class="button is-small" type="button" @click="openEditCategory(c)">Edit</button>
                      <button class="button is-danger is-light is-small" type="button" @click="openDeleteCategory(c)">Delete</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Sub-categories -->
        <div class="column">
          <div class="box">
            <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
              <p class="title is-6">Sub-categories</p>
              <button class="button is-small" type="button" @click="onRetry">Refresh</button>
            </div>

            <div v-if="!subcategories.length" class="has-text-grey">No sub-categories yet.</div>

            <table v-else class="table is-fullwidth is-striped is-hoverable">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th class="has-text-right">Products</th>
                  <th class="has-text-right" v-if="auth.isAdmin">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in subcategories" :key="s.id">
                  <td>{{ s.name }}</td>
                  <td>{{ catName(s.category_id) }}</td>
                  <td class="has-text-right">{{ subCounts[s.id] ?? 0 }}</td>
                  <td class="has-text-right" v-if="auth.isAdmin">
                    <div class="buttons is-right">
                      <button class="button is-small" type="button" @click="openEditSubcategory(s)">Edit</button>
                      <button class="button is-danger is-light is-small" type="button" @click="openDeleteSubcategory(s)">Delete</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AsyncBlock>

    <!-- Category modal -->
    <UiModal
      v-model:open="showCategoryForm"
      :title="catMode === 'create' ? 'Create category' : 'Update category'"
    >
      <CategoryForm
        ref="catFormRef"
        :mode="catMode"
        :initial="catInitial"
        @submit="submitCategory"
        @cancel="showCategoryForm = false"
      />
    </UiModal>

    <!-- Category delete -->
    <UiModal v-model:open="showCatDelete" title="Delete category">
      <DeleteConfirm
        :name="String(catInitial.name || '')"
        @confirm="confirmDeleteCategory"
        @cancel="showCatDelete = false"
      />
    </UiModal>

    <!-- Sub-category modal -->
    <UiModal
      v-model:open="showSubForm"
      :title="subMode === 'create' ? 'Create sub-category' : 'Update sub-category'"
    >
      <SubcategoryForm
        ref="subFormRef"
        :mode="subMode"
        :categories="categories"
        :initial="subInitial"
        @submit="submitSubcategory"
        @cancel="showSubForm = false"
      />
    </UiModal>

    <!-- Sub-category delete -->
    <UiModal v-model:open="showSubDelete" title="Delete sub-category">
      <DeleteConfirm
        :name="String(subInitial.name || '')"
        @confirm="confirmDeleteSubcategory"
        @cancel="showSubDelete = false"
      />
    </UiModal>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type ComponentPublicInstance } from 'vue'
import { useRouter } from 'vue-router'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import UiModal from '@/components/ui/UiModal.vue'
import DeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import CategoryForm from '@/components/categories/CategoryForm.vue'
import SubcategoryForm from '@/components/categories/SubcategoryForm.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useCategories } from '@/composables/useCategories'
import { useNotifications } from '@/composables/useNotifications'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'
import type { Category, Subcategory } from '@/types/categories'
import {
  createCategory, updateCategory, deleteCategory,
  createSubcategory, updateSubcategory, deleteSubcategory,
  countProductsByCategory, countProductsBySubcategory,
} from '@/services/categories.service'

type ExposedSetFieldError = ComponentPublicInstance<{ setFieldError: (f: string, m: string) => void }>

const router = useRouter()
const auth = useAuthStore()

// Restrict access to admins (soft-guard inside the view)
if (!auth.isAdmin) router.replace({ name: 'products' })

/* Data */
const cats = useCategories()
const loading = computed(() => cats.loading.value)
const errMsg = computed(() => cats.error.value || null)
const categories = cats.categories
const subcategories = cats.subcategories

const { success, error: notifyError } = useNotifications()

async function fetchAll(force = false) {
  try {
    await cats.fetchAll(force)
  } catch (e) {
    notifyError((e as Error).message || 'Failed to load categories')
  }
}

onMounted(async () => {
  await fetchAll(true)
  await refreshCounts()
})

/* Counts */
const countsLoading = ref(false)
const catCounts = ref<Record<string, number>>({})
const subCounts = ref<Record<string, number>>({})

async function refreshCounts() {
  countsLoading.value = true
  try {
    const catPromises = categories.value.map(async c => ({ id: c.id, n: await countProductsByCategory(c.id) }))
    const subPromises = subcategories.value.map(async s => ({ id: s.id, n: await countProductsBySubcategory(s.id) }))
    const [catRes, subRes] = await Promise.all([Promise.all(catPromises), Promise.all(subPromises)])
    catCounts.value = Object.fromEntries(catRes.map(r => [r.id, r.n]))
    subCounts.value = Object.fromEntries(subRes.map(r => [r.id, r.n]))
  } finally {
    countsLoading.value = false
  }
}

function catName(id: string) {
  const c = categories.value.find(x => x.id === id)
  return c?.name || '—'
}

/* Category CRUD */
const showCategoryForm = ref(false)
const catMode = ref<'create'|'update'>('create')
const catInitial = ref<Partial<{ id: string; name: string }>>({})
const catFormRef = ref<ExposedSetFieldError | null>(null)

async function submitCategory(v: { name: string }) {
  const mapPB = catFormRef.value
    ? usePBErrorMapping(catFormRef.value.setFieldError, { kind: 'category' })
    : null
  try {
    if (catMode.value === 'create') {
      await createCategory({ name: v.name.trim() })
      success('Category created.')
    } else {
      await updateCategory(String(catInitial.value.id), { name: v.name.trim() })
      success('Category updated.')
    }
    showCategoryForm.value = false
    await fetchAll(true)
    await refreshCounts()
  } catch (err) {
    const top = mapPB?.(err)
    notifyError(top ?? 'Something went wrong. Please try again.')
  }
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

const showCatDelete = ref(false)
function openDeleteCategory(c: Category) {
  catInitial.value = { id: c.id, name: c.name }
  showCatDelete.value = true
}
async function confirmDeleteCategory() {
  try {
    await deleteCategory(String(catInitial.value.id))
    success('Category deleted.')
    showCatDelete.value = false
    await fetchAll(true)
    await refreshCounts()
  } catch (e) {
    notifyError((e as Error).message || 'Failed to delete category')
  }
}

/* Sub-category CRUD */
const showSubForm = ref(false)
const subMode = ref<'create'|'update'>('create')
const subInitial = ref<Partial<{ id: string; name: string; category_id: string }>>({})
const subFormRef = ref<ExposedSetFieldError | null>(null)

async function submitSubcategory(v: { name: string; category_id: string }) {
  const mapPB = subFormRef.value
    ? usePBErrorMapping(subFormRef.value.setFieldError, { kind: 'sub-category' })
    : null
  try {
    if (subMode.value === 'create') {
      await createSubcategory({ name: v.name.trim(), category_id: v.category_id })
      success('Sub-category created.')
    } else {
      await updateSubcategory(String(subInitial.value.id), { name: v.name.trim(), category_id: v.category_id })
      success('Sub-category updated.')
    }
    showSubForm.value = false
    await fetchAll(true)
    await refreshCounts()
  } catch (err) {
    const top = mapPB?.(err)
    notifyError(top ?? 'Something went wrong. Please try again.')
  }
}

function openCreateSubcategory() {
  subMode.value = 'create'
  subInitial.value = {}
  showSubForm.value = true
}
function openEditSubcategory(s: Subcategory) {
  subMode.value = 'update'
  subInitial.value = { id: s.id, name: s.name, category_id: s.category_id }
  showSubForm.value = true
}

const showSubDelete = ref(false)
function openDeleteSubcategory(s: Subcategory) {
  subInitial.value = { id: s.id, name: s.name }
  showSubDelete.value = true
}
async function confirmDeleteSubcategory() {
  try {
    await deleteSubcategory(String(subInitial.value.id))
    success('Sub-category deleted.')
    showSubDelete.value = false
    await fetchAll(true)
    await refreshCounts()
  } catch (e) {
    notifyError((e as Error).message || 'Failed to delete sub-category')
  }
}

async function onRetry() {
  await fetchAll(true)
  await refreshCounts()
}
</script>
