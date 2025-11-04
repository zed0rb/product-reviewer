<template>
  <div class="box">
    <SubcategoriesTable
      :items="items"
      :counts="counts"
      :can-manage="canManage"
      :cat-name-by-id="catNameById"
      @create="openCreate"
      @edit="openEdit"
      @delete="openDelete"
    />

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
import SubcategoriesTable from '@/components/categories/SubcategoriesTable.vue'
import type { Category, Subcategory } from '@/types/categories'
import { useSubcategoryModals } from '@/composables/useSubcategoryModals'
import { useNotifications } from '@/composables/useNotifications'

const props = defineProps<{
  items: Subcategory[]
  counts: Record<string, number>
  categories: Category[]
  canManage?: boolean
  onRefresh: () => Promise<void>
}>()

const { error: notifyError } = useNotifications()

const { showForm, showDelete, mode, initial, setFieldErrorRef, submit, confirmDelete } =
  useSubcategoryModals()

type ExposedSetFieldError = { setFieldError: (field: string, msg: string) => void }
const formRef = ref<ExposedSetFieldError | null>(null)
watch(formRef, (inst) => {
  setFieldErrorRef.value = inst?.setFieldError ?? null
})

const catNameMap = computed<Record<string, string>>(() => {
  const m: Record<string, string> = {}
  for (const c of props.categories) m[c.id] = c.name
  return m
})
function catNameById(id: string): string {
  return catNameMap.value[id] ?? '—'
}

const formKey = ref(0)
const bumpKey = () => {
  formKey.value++
}

function openCreate() {
  mode.value = 'create'
  initial.value = {}
  bumpKey()
  showForm.value = true
}
function openEdit(s: { id: string; name: string; category_id: string }) {
  mode.value = 'update'
  initial.value = { id: s.id, name: s.name, category_id: s.category_id }
  bumpKey()
  showForm.value = true
}

function openDelete(s: { id: string; name: string }) {
  if ((props.counts[s.id] ?? 0) > 0) {
    notifyError('This sub-category is used by products. Reassign or delete those products first.')
    return
  }
  initial.value = { id: s.id, name: s.name }
  showDelete.value = true
}
</script>
