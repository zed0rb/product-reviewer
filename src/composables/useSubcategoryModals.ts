import { ref } from 'vue'
import { useNotifications } from '@/composables/useNotifications'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'
import {
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from '@/services/categories.service'

type SetFieldError = (field: string, message: string) => void

export function useSubcategoryModals() {
  const showForm = ref(false)
  const showDelete = ref(false)

  const mode = ref<'create' | 'update'>('create')
  const initial = ref<Partial<{ id: string; name: string; category_id: string }>>({})

  const setFieldErrorRef = ref<SetFieldError | null>(null)

  const { success, error: notifyError } = useNotifications()

  async function submit(
    values: { name: string; category_id: string },
    refresh: () => Promise<void>,
  ) {
    const mapPB = setFieldErrorRef.value
      ? usePBErrorMapping(setFieldErrorRef.value, { kind: 'sub-category' })
      : null

    try {
      const name = values.name.trim()
      const category_id = values.category_id
      if (mode.value === 'create') {
        await createSubcategory({ name, category_id })
        success('Sub-category created.')
      } else {
        await updateSubcategory(String(initial.value.id), { name, category_id })
        success('Sub-category updated.')
      }
      showForm.value = false
      await refresh()
    } catch (err) {
      notifyError(mapPB?.(err) ?? 'Something went wrong. Please try again.')
    }
  }

  async function confirmDelete(refresh: () => Promise<void>) {
    try {
      await deleteSubcategory(String(initial.value.id))
      success('Sub-category deleted.')
      showDelete.value = false
      await refresh()
    } catch (e) {
      notifyError((e as Error).message || 'Failed to delete sub-category')
    }
  }

  return {
    showForm,
    showDelete,
    mode,
    initial,
    setFieldErrorRef,
    submit,
    confirmDelete,
  }
}
