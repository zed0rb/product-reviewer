<template>
  <div class="box">
    <CrudTable
      title="Categories"
      :items="items"
      :columns="cols"
      :can-manage="canManage"
      :empty-text="'No categories yet.'"
      :create-label="'+ New Category'"
      @create="openCreate"
      @edit="openEdit"
      @delete="openDelete"
    >
      <template #cell-products="{ row }">
        <span>{{ productCount(row) }}</span>
      </template>
    </CrudTable>

    <UiModal
      v-model:open="showForm"
      :title="mode === 'create' ? 'Create category' : 'Update category'"
    >
      <CategoryForm
        :key="formKey"
        ref="formRef"
        :mode="mode"
        :initial="initial"
        @submit="(v) => submit(v, onRefresh)"
        @cancel="showForm = false"
      />
    </UiModal>

    <UiModal v-model:open="showDelete" title="Delete category">
      <DeleteConfirm
        :name="String(initial.name || '')"
        @confirm="() => confirmDelete(onRefresh)"
        @cancel="showDelete = false"
      />
    </UiModal>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import UiModal from '@/components/ui/UiModal.vue'
import DeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import CategoryForm from '@/components/categories/CategoryForm.vue'
import type { Category } from '@/types/categories'
import { useCategoryModals } from '@/composables/useCategoryModals'
import CrudTable, { type CrudColumn } from '@/components/categories/CrudTable.vue'
import { useNotifications } from '@/composables/useNotifications'

const props = defineProps<{
  items: Category[]
  counts: Record<string, number>
  canManage?: boolean
  onRefresh: () => Promise<void>
}>()

const cols = computed<CrudColumn[]>(() => [
  { key: 'name', label: 'Name' },
  { key: 'products', label: 'Products', align: 'right' },
])

const { error: notifyError } = useNotifications()
const { showForm, showDelete, mode, initial, setFieldErrorRef, submit, confirmDelete } =
  useCategoryModals()

type ExposedSetFieldError = { setFieldError: (field: string, msg: string) => void }
const formRef = ref<ExposedSetFieldError | null>(null)
watch(formRef, (inst) => {
  setFieldErrorRef.value = inst?.setFieldError ?? null
})

const formKey = ref(0)
const bumpKey = () => {
  formKey.value++
}

function isCategory(v: unknown): v is Category {
  return (
    !!v &&
    typeof v === 'object' &&
    typeof (v as Record<string, unknown>).id === 'string' &&
    typeof (v as Record<string, unknown>).name === 'string'
  )
}

function productCount(row: unknown): number {
  return isCategory(row) ? (props.counts[row.id] ?? 0) : 0
}

function openCreate() {
  mode.value = 'create'
  initial.value = {}
  bumpKey()
  showForm.value = true
}
function openEdit(row: unknown) {
  if (!isCategory(row)) {
    notifyError('Invalid category payload.')
    return
  }
  mode.value = 'update'
  initial.value = { id: row.id, name: row.name }
  bumpKey()
  showForm.value = true
}
function openDelete(row: unknown) {
  if (!isCategory(row)) {
    notifyError('Invalid category payload.')
    return
  }
  if ((props.counts[row.id] ?? 0) > 0) {
    notifyError('This category is used by products. Reassign or delete those products first.')
    return
  }
  initial.value = { id: row.id, name: row.name }
  showDelete.value = true
}
</script>
