<template>
  <div class="box">
    <CrudTable
      title="Sub-categories"
      :items="items"
      :columns="cols"
      :can-manage="canManage"
      :empty-text="'No sub-categories yet.'"
      :create-label="'+ New Sub-category'"
      @create="openCreate"
      @edit="openEdit"
      @delete="openDelete"
    >
      <template #cell-category="{ row }">
        <span class="break-any" :title="subCatName(row)">{{ subCatName(row) }}</span>
      </template>
      <template #cell-products="{ row }">
        <span>{{ subProductCount(row) }}</span>
      </template>
    </CrudTable>

    <UiModal
      v-model:open="showForm"
      :title="mode === 'create' ? 'Create sub-category' : 'Update sub-category'"
    >
      <SubcategoryForm
        :key="formKey"
        ref="formRef"
        :mode="mode"
        :categories="categories"
        :initial="initial"
        @submit="(v) => submit(v, onRefresh)"
        @cancel="showForm = false"
      />
    </UiModal>

    <UiModal v-model:open="showDelete" title="Delete sub-category">
      <DeleteConfirm
        :name="String(initial.name || '')"
        @confirm="() => confirmDelete(onRefresh)"
        @cancel="showDelete = false"
      />
    </UiModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UiModal from '@/components/ui/UiModal.vue'
import DeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import SubcategoryForm from '@/components/categories/SubcategoryForm.vue'
import type { Category, Subcategory } from '@/types/categories'
import { useSubcategoryModals } from '@/composables/useSubcategoryModals'
import CrudTable, { type CrudColumn } from '@/components/categories/CrudTable.vue'
import { useNotifications } from '@/composables/useNotifications'

const props = defineProps<{
  items: Subcategory[]
  counts: Record<string, number>
  categories: Category[]
  canManage?: boolean
  onRefresh: () => Promise<void>
}>()

const cols = computed<CrudColumn[]>(() => [
  { key: 'name', label: 'Name' },
  { key: 'category', label: 'Category' },
  { key: 'products', label: 'Products', align: 'right' },
])

const { error: notifyError } = useNotifications()
const { showForm, showDelete, mode, initial, setFieldErrorRef, submit, confirmDelete } =
  useSubcategoryModals()

type ExposedSetFieldError = { setFieldError: (field: string, msg: string) => void }
const formRef = ref<ExposedSetFieldError | null>(null)
watch(formRef, (inst) => { setFieldErrorRef.value = inst?.setFieldError ?? null })

const formKey = ref(0)
const bumpKey = () => { formKey.value++ }

const catNameMap = computed<Record<string, string>>(() => {
  const m: Record<string, string> = {}
  for (const c of props.categories) m[c.id] = c.name
  return m
})

function isSubcategory(v: unknown): v is Subcategory {
  return !!v && typeof v === 'object'
    && typeof (v as Record<string, unknown>).id === 'string'
    && typeof (v as Record<string, unknown>).name === 'string'
    && typeof (v as Record<string, unknown>).category_id === 'string'
}

function subCatName(row: unknown): string {
  return isSubcategory(row) ? (catNameMap.value[row.category_id] ?? '—') : '—'
}
function subProductCount(row: unknown): number {
  return isSubcategory(row) ? (props.counts[row.id] ?? 0) : 0
}

function openCreate() {
  mode.value = 'create'
  initial.value = {}
  bumpKey()
  showForm.value = true
}
function openEdit(row: unknown) {
  if (!isSubcategory(row)) { notifyError('Invalid sub-category payload.'); return }
  mode.value = 'update'
  initial.value = { id: row.id, name: row.name, category_id: row.category_id }
  bumpKey()
  showForm.value = true
}
function openDelete(row: unknown) {
  if (!isSubcategory(row)) { notifyError('Invalid sub-category payload.'); return }
  if ((props.counts[row.id] ?? 0) > 0) {
    notifyError('This sub-category is used by products. Reassign or delete those products first.')
    return
  }
  initial.value = { id: row.id, name: row.name }
  showDelete.value = true
}
</script>

<style scoped>
.break-any { white-space: normal; overflow-wrap: anywhere; word-break: break-word; }
</style>
