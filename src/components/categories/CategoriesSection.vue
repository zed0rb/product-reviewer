<template>
  <div class="box">
    <CategoriesTable
      :items="items"
      :counts="counts"
      :can-manage="canManage"
      @create="openCreate"
      @edit="openEdit"
      @delete="openDelete"
    />

    <UiModal v-model:open="showForm" :title="mode === 'create' ? 'Create category' : 'Update category'">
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
import { ref, watch } from 'vue'
import UiModal from '@/components/ui/UiModal.vue'
import DeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import CategoryForm from '@/components/categories/CategoryForm.vue'
import CategoriesTable from '@/components/categories/CategoriesTable.vue'
import type { Category } from '@/types/categories'
import { useCategoryModals } from '@/composables/useCategoryModals'

defineProps<{
  items: Category[]
  counts: Record<string, number>
  canManage?: boolean
  onRefresh: () => Promise<void>
}>()

const {
  showForm, showDelete, mode, initial,
  setFieldErrorRef, submit, confirmDelete,
} = useCategoryModals()

type ExposedSetFieldError = { setFieldError: (field: string, msg: string) => void }
const formRef = ref<ExposedSetFieldError | null>(null)
watch(formRef, (inst) => { setFieldErrorRef.value = inst?.setFieldError ?? null })

const formKey = ref(0)
const bumpKey = () => { formKey.value++ }

function openCreate() {
  mode.value = 'create'
  initial.value = {}
  bumpKey()
  showForm.value = true
}
function openEdit(c: Category) {
  mode.value = 'update'
  initial.value = { id: c.id, name: c.name }
  bumpKey()
  showForm.value = true
}
function openDelete(c: Category) {
  initial.value = { id: c.id, name: c.name }
  showDelete.value = true
}
</script>
