import { ref, computed, watch, onMounted } from 'vue'
import { DEFAULT_PER_PAGE } from '@/config/pagination'
import type { Product } from '@/types/products'
import { getProducts, getProduct } from '@/services/products.service'

export function useProducts() {
  const items = ref<Product[]>([])
  const byId = ref<Record<string, Product>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)

  const q = ref('')
  const categoryId = ref<string>('')
  const subcategoryId = ref<string>('')

  const page = ref(1)
  const perPage = ref(DEFAULT_PER_PAGE)
  const totalItems = ref(0)
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / Math.max(1, perPage.value))))

  async function fetchList(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const res = await getProducts({
        search: q.value,
        categoryId: categoryId.value || undefined,
        subcategoryId: subcategoryId.value || undefined,
        page: page.value,
        perPage: perPage.value,
      })
      items.value = res.items
      totalItems.value = res.totalItems
      page.value = res.page
      perPage.value = res.perPage
      byId.value = {}
      for (const p of res.items) byId.value[p.id] = p
    } catch (e) {
      error.value = (e as Error).message || 'Failed to load products'
      items.value = []
      byId.value = {}
      totalItems.value = 0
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
      error.value = (e as Error).message || `Failed to load product ${id}`
      throw e
    } finally {
      loading.value = false
    }
  }

  function setQuery(v: string) { q.value = v; page.value = 1 }
  function setCategory(v: string) { categoryId.value = v; subcategoryId.value = ''; page.value = 1 }
  function setSubcategory(v: string) { subcategoryId.value = v; page.value = 1 }
  function setPage(n: number) { page.value = Math.max(1, n) }
  function setPerPage(n: number) { perPage.value = Math.max(1, n); page.value = 1 }
  function clearFilters() { q.value = ''; categoryId.value = ''; subcategoryId.value = ''; page.value = 1 }

  watch([perPage, totalItems], () => {
    const max = Math.max(1, Math.ceil(totalItems.value / Math.max(1, perPage.value)))
    if (page.value > max) page.value = max
  })

  let t: number | undefined
  watch([q, categoryId, subcategoryId, page, perPage], () => {
    window.clearTimeout(t)
    t = window.setTimeout(() => { void fetchList() }, 300)
  })

  watch([perPage, totalItems], () => {
    const max = Math.max(1, Math.ceil(totalItems.value / Math.max(1, perPage.value)))
    if (page.value > max) page.value = max
  })

  onMounted(() => { void fetchList() })

  return {
    items, byId, loading, error, q, categoryId, subcategoryId, page, perPage, totalItems, totalPages,
    fetchList, fetchOne, setQuery, setCategory, setSubcategory, setPage, setPerPage, clearFilters,
  }
}
