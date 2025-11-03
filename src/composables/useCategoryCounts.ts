import { ref } from 'vue'
import type { Category, Subcategory } from '@/types/categories'
import { countProductsByCategory, countProductsBySubcategory } from '@/services/categories.service'

export function useCategoryCounts() {
  const catCounts = ref<Record<string, number>>({})
  const subCounts = ref<Record<string, number>>({})
  const loading = ref(false)

  async function load(categories: Category[], subcategories: Subcategory[]) {
    loading.value = true
    try {
      const catRes = await Promise.all(categories.map(async c => [c.id, await countProductsByCategory(c.id)] as const))
      const subRes = await Promise.all(subcategories.map(async s => [s.id, await countProductsBySubcategory(s.id)] as const))
      catCounts.value = Object.fromEntries(catRes)
      subCounts.value = Object.fromEntries(subRes)
    } finally {
      loading.value = false
    }
  }

  return { catCounts, subCounts, loading, load }
}