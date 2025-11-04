import { ref } from 'vue'
import { useNotifications } from '@/composables/useNotifications'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'
import { createCategory, updateCategory, deleteCategory } from '@/services/categories.service'


type SetFieldError = (field: string, message: string) => void

export function useCategoryModals() {
  const showForm = ref(false)
  const showDelete = ref(false)

  const mode = ref<'create' | 'update'>('create')
  const initial = ref<Partial<{ id: string; name: string }>>({})

  const setFieldErrorRef = ref<SetFieldError | null>(null)

  const { success, error: notifyError } = useNotifications()

  async function submit(values: { name: string }, refresh: () => Promise<void>) {
    const mapPB = setFieldErrorRef.value
      ? usePBErrorMapping(setFieldErrorRef.value, { kind: 'category' })
      : null

    try {
      const name = values.name.trim()
      if (mode.value === 'create') {
        await createCategory({ name })
        success('Category created.')
      } else {
        await updateCategory(String(initial.value.id), { name })
        success('Category updated.')
      }
      showForm.value = false
      await refresh()
    } catch (err) {
      notifyError(mapPB?.(err) ?? 'Something went wrong. Please try again.')
    }
  }

  async function confirmDelete(refresh: () => Promise<void>) {
    const id = String(initial.value.id || '')
    if (!id) {
      notifyError('Invalid category id.')
      return
    }
    try {
      await deleteCategory(id)
      success('Category deleted.')
      showDelete.value = false
      await refresh()
    } catch (e) {
      notifyError((e as Error).message || 'Failed to delete category')
    }
  }

  return { showForm, showDelete, mode, initial, setFieldErrorRef, submit, confirmDelete }
}
