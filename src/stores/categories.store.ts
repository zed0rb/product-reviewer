import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Category, Subcategory } from '@/types/categories'
import { getCategories, getSubcategories } from '@/services/categories.service'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref<Category[]>([])
  const subcategories = ref<Subcategory[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  let initialized = false
  let inflight: Promise<void> | null = null

  const byCategory = computed<Record<string, Subcategory[]>>(() => {
    const map: Record<string, Subcategory[]> = {}
    for (const sc of subcategories.value) {
      ;(map[sc.category_id] ||= []).push(sc)
    }
    return map
  })

  function subcatsOf(categoryId?: string): Subcategory[] {
    if (!categoryId) return []
    return byCategory.value[categoryId] || []
  }

  async function fetchAll(force = false): Promise<void> {
    if (loading.value) return inflight ?? Promise.resolve()
    if (initialized && !force) return

    loading.value = true
    error.value = null
    inflight = (async () => {
      try {
        const [cats, subs] = await Promise.all([getCategories(), getSubcategories()])
        categories.value = Array.isArray(cats) ? cats : []
        subcategories.value = Array.isArray(subs) ? subs : []
        initialized = true
      } catch (e) {
        error.value = (e as Error).message || 'Failed to load categories'
        categories.value = []
        subcategories.value = []
        initialized = false
        throw e
      } finally {
        loading.value = false
        inflight = null
      }
    })()
    return inflight
  }

  return { categories, subcategories, loading, error, byCategory, fetchAll, subcatsOf }
})
