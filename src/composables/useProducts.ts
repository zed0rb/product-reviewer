import { ref, computed, watch } from 'vue'
import { DEFAULT_PER_PAGE } from '@/config/pagination'
import type { Product } from '@/types/products'
import { getProducts, getProduct } from '@/services/products.service'
import type { Subcategory } from '@/types/categories'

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
const totalPages = computed(() =>
  Math.max(1, Math.ceil(totalItems.value / Math.max(1, perPage.value))),
)

const inFlight = new Map<string, Promise<Product>>()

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
  } finally {
    loading.value = false
  }
}

async function fetchOne(id: string): Promise<Product> {
  const cached = byId.value[id]
  if (cached) return cached
  if (inFlight.has(id)) return inFlight.get(id)!

  loading.value = true
  error.value = null
  const p = (async () => {
    try {
      const prod = await getProduct(id)
      byId.value[prod.id] = prod
      if (!items.value.find((x) => x.id === prod.id)) items.value.push(prod)
      return prod
    } catch (e) {
      error.value = (e as Error).message || `Failed to load product ${id}`
      throw e
    } finally {
      inFlight.delete(id)
      loading.value = false
    }
  })()
  inFlight.set(id, p)
  return p
}

function setQuery(v: string) {
  q.value = v
  page.value = 1
}
function setCategory(v: string) {
  categoryId.value = v
  subcategoryId.value = ''
  page.value = 1
}
function setSubcategory(v: string) {
  subcategoryId.value = v
  page.value = 1
}
function setPage(n: number) {
  page.value = Math.max(1, n)
}
function setPerPage(n: number) {
  perPage.value = Math.max(1, n)
  page.value = 1
}
function clearFilters() {
  q.value = ''
  categoryId.value = ''
  subcategoryId.value = ''
  page.value = 1
}

watch([perPage, totalItems], () => {
  const max = Math.max(1, Math.ceil(totalItems.value / Math.max(1, perPage.value)))
  if (page.value > max) page.value = max
})

let t: number | undefined
watch([q, categoryId, subcategoryId, page, perPage], () => {
  window.clearTimeout(t)
  t = window.setTimeout(() => {
    void fetchList()
  }, 300)
})

let initialized = false
function ensureInit() {
  if (initialized) return
  initialized = true
  void fetchList()
}

function removeLocal(id: string) {
  delete byId.value[id]
  const idx = items.value.findIndex(p => p.id === id)
  if (idx !== -1) items.value.splice(idx, 1)
  if (totalItems.value > 0) totalItems.value -= 1
}

async function refresh(): Promise<void> {
  await fetchList()
}

function updateLocalSubcategoryMeta(
  subId: string,
  patch: { name?: string; category_id?: string }
): void {
  const apply = (p: Product) => {
    if (p.sub_category_id !== subId) return
    if (patch.category_id) p.category_id = patch.category_id

    const ex = (p.expand ?? (p.expand = {} as NonNullable<Product['expand']>))

    const sc = ex.sub_category_id as Subcategory | undefined
    if (sc) {
      if (patch.name !== undefined) sc.name = patch.name
      if (patch.category_id !== undefined) sc.category_id = patch.category_id
    } else if (patch.name !== undefined || patch.category_id !== undefined) {
      ex.sub_category_id = {
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.category_id !== undefined ? { category_id: patch.category_id } : {}),
      } as Subcategory
    }
  }

  for (const p of items.value) apply(p)
  for (const p of Object.values(byId.value)) apply(p)
}

export function useProducts() {
  ensureInit()
  return {
    items,
    byId,
    loading,
    error,
    q,
    categoryId,
    subcategoryId,
    page,
    perPage,
    totalItems,
    totalPages,
    fetchList,
    fetchOne,
    setQuery,
    setCategory,
    setSubcategory,
    setPage,
    setPerPage,
    clearFilters,
    removeLocal,
    refresh,
    updateLocalSubcategoryMeta,
  }
}
