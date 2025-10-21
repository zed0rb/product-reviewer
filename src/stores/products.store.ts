import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Product } from '@/types/products'
import { getProducts, getProduct } from '@/services/products.service'

export const useProductsStore = defineStore('products', () => {
  const items = ref<Product[]>([])
  const byId = ref<Record<string, Product>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)
  const q = ref('')

  const total = computed(() => items.value.length)

  async function fetchList(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const list = await getProducts(q.value)
      items.value = list
      byId.value = {}
      for (const p of list) byId.value[p.id] = p
    } catch (e) {
      error.value = (e as Error).message
      items.value = []
      byId.value = {}
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchOne(id: string): Promise<Product> {
    const cached = byId.value[id]
    if (cached) return cached
    loading.value = true
    error.value = null
    try {
      const p = await getProduct(id)
      byId.value[p.id] = p
      if (!items.value.find(x => x.id === p.id)) items.value.push(p)
      return p
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function setQuery(value: string) { q.value = value }

  return { items, byId, loading, error, total, q, setQuery, fetchList, fetchOne }
})