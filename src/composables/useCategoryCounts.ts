import { ref } from 'vue'
import type { Category, Subcategory } from '@/types/categories'
import { http } from '@/services/http'
import { PB_COLLECTIONS } from '@/config/env'

type ProductRef = {
  id: string
  category_id?: string
  sub_category_id?: string
}

type PBList<T> = { page?: number; perPage?: number; totalItems?: number; items?: T[] }

export function useCategoryCounts() {
  const catCounts = ref<Record<string, number>>({})
  const subCounts = ref<Record<string, number>>({})
  const loading = ref(false)
  const loadedOnce = ref(false)

  async function load(categories: Category[], subcategories: Subcategory[]) {
    if (loading.value) return
    loading.value = true

    const catMap: Record<string, number> = Object.fromEntries(categories.map(c => [c.id, 0]))
    const subMap: Record<string, number> = Object.fromEntries(subcategories.map(s => [s.id, 0]))

    try {
      let page = 1
      const perPage = 200
      while (true) {
        const { data } = await http.get<PBList<ProductRef>>(
          `/collections/${PB_COLLECTIONS.products}/records`,
          { params: { page, perPage, fields: 'id,category_id,sub_category_id' } },
        )
        const items = Array.isArray(data?.items) ? (data!.items as ProductRef[]) : []

        for (const p of items) {
          const cid = p.category_id
          const sid = p.sub_category_id

          if (cid && Object.prototype.hasOwnProperty.call(catMap, cid)) {
            catMap[cid] = (catMap[cid] ?? 0) + 1
          }
          if (sid && Object.prototype.hasOwnProperty.call(subMap, sid)) {
            subMap[sid] = (subMap[sid] ?? 0) + 1
          }
        }

        if (items.length < perPage) break
        page += 1
      }

      catCounts.value = catMap
      subCounts.value = subMap
      loadedOnce.value = true
    } finally {
      loading.value = false
    }
  }

  async function refresh(categories: Category[], subcategories: Subcategory[]) {
    await load(categories, subcategories)
  }

  return { catCounts, subCounts, loading, loadedOnce, load, refresh }
}
