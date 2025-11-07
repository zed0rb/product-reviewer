import { ref } from 'vue'
import { useNotifications } from '@/composables/useNotifications'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'
import {
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from '@/services/categories.service'
import { useCategoriesStore } from '@/stores/categories.store'
import { reassignCategoryForSubcategory } from '@/services/products.service'
import { useProducts } from '@/composables/useProducts'
import type { Product } from '@/types/products'
import type { Subcategory } from '@/types/categories'

type SetFieldError = (field: string, message: string) => void

export function useSubcategoryModals() {
  const showForm = ref(false)
  const showDelete = ref(false)

  const mode = ref<'create' | 'update'>('create')
  const initial = ref<Partial<{ id: string; name: string; category_id: string }>>({})

  const setFieldErrorRef = ref<SetFieldError | null>(null)

  const { success, error: notifyError } = useNotifications()
  const cats = useCategoriesStore()
  const products = useProducts()

  const norm = (s: string) => s.trim().toLocaleLowerCase()
  const nameExists = (name: string, category_id: string, excludeId?: string) =>
    cats.subcategories.some(
      (sc) => sc.category_id === category_id && norm(sc.name) === norm(name) && sc.id !== excludeId,
    )

  function updateLocalProductsForSubcategory(
    subId: string,
    patch: { name?: string; category_id?: string },
  ): void {
    const apply = (p: Product) => {
      if (p.sub_category_id !== subId) return
      if (patch.category_id) p.category_id = patch.category_id

      const ex = (p.expand ?? (p.expand = {}))
      const current = (ex.sub_category_id ?? ({} as Subcategory)) as Subcategory
      const next: Subcategory = {
        ...current,
        ...(patch.name ? { name: patch.name } : {}),
        ...(patch.category_id ? { category_id: patch.category_id } : {}),
      }
      ex.sub_category_id = next
    }

    products.items.value.forEach(apply)
    Object.values(products.byId.value).forEach(apply)
  }

  async function submit(
    values: { name: string; category_id: string },
    refresh: () => Promise<void>,
  ) {
    const mapPB = setFieldErrorRef.value
      ? usePBErrorMapping(setFieldErrorRef.value, {
          kind: 'sub-category',
          overrides: {
            name: (raw, lm) =>
              lm.includes('unique') ? 'A sub-category with this name already exists.' : undefined,
          },
        })
      : null

    try {
      const name = values.name.trim()
      const category_id = values.category_id

      const excludeId = mode.value === 'update' ? String(initial.value.id) : undefined
      if (nameExists(name, category_id, excludeId)) {
        setFieldErrorRef.value?.('name', 'Sub-category name is already taken.')
        return
      }

      if (mode.value === 'create') {
        await createSubcategory({ name, category_id })
        success('Sub-category created.')
      } else {
        const subId = String(initial.value.id)
        const moved = !!initial.value.category_id && initial.value.category_id !== category_id

        await updateSubcategory(subId, { name, category_id })
        updateLocalProductsForSubcategory(subId, { name, ...(moved ? { category_id } : {}) })

        if (moved) {
          const n = await reassignCategoryForSubcategory(subId, category_id)
          success(`Reassigned ${n} product${n === 1 ? '' : 's'} to the new category.`)
          await products.refresh()
        } else {
          success('Sub-category updated.')
        }
      }

      showForm.value = false
      await refresh()
    } catch (err) {
      const banner = mapPB?.(err)
      if (banner) notifyError(banner)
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
