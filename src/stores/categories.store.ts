import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Category, Subcategory } from '@/types/categories'
import { getCategories, getSubcategories } from '@/services/categories.service'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref<Category[]>([])
  const subcategories = ref<Subcategory[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const byCategory = computed(() => {
    const map: Record<string, Subcategory[]> = {}
    for (const sc of subcategories.value) {
      ;(map[sc.category_id] ||= []).push(sc)
    }
    return map
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const [cats, subs] = await Promise.all([getCategories(), getSubcategories()])
      categories.value = cats
      subcategories.value = subs
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function subcatsOf(categoryId?: string) {
    if (!categoryId) return []
    return byCategory.value[categoryId] || []
  }

  return { categories, subcategories, loading, error, fetchAll, subcatsOf }
})
