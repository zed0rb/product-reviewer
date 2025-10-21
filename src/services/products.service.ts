import { http } from './http'
import { PB_PRODUCTS_COLLECTION } from '@/config/env'
import type { Product } from '@/types/products'

export type ProductListParams = {
  search?: string
  categoryId?: string
  subcategoryId?: string
}


function esc(q: string) {
  return q.trim().replace(/"/g, '\\"')
}

function buildSearchFilter({ search, categoryId, subcategoryId }: ProductListParams): string | undefined {
  const filters: string[] = []
  if (search) filters.push(`(name ~ "${esc(search)}" || short_description ~ "${esc(search)}" || description ~ "${esc(search)}")`)
  if (categoryId) filters.push(`(category_id = "${esc(categoryId)}")`)
  if (subcategoryId) filters.push(`(sub_category_id = "${esc(subcategoryId)}")`)
  return filters.length > 0 ? filters.join(' && ') : undefined
}

export async function getProducts(params: ProductListParams = {}): Promise<Product[]> {
  const filter = buildSearchFilter(params)
 const req = filter
    ? http.get<{ items: Product[] }>(`/collections/${PB_PRODUCTS_COLLECTION}/records`, { params: { filter } })
    : http.get<{ items: Product[] }>(`/collections/${PB_PRODUCTS_COLLECTION}/records`)

  const { data } = await req
  return Array.isArray(data?.items) ? data.items : []
}

export async function getProduct(id: string): Promise<Product> {
  const { data } = await http.get<Product>(
    `/collections/${PB_PRODUCTS_COLLECTION}/records/${encodeURIComponent(id)}`
  )
  return data
}

export async function createProduct(form: FormData): Promise<Product> {
  const { data } = await http.post<Product>(
    `/collections/${PB_PRODUCTS_COLLECTION}/records`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  return data
}

export async function updateProduct(id: string, form: FormData): Promise<Product> {
  const { data } = await http.patch<Product>(
    `/collections/${PB_PRODUCTS_COLLECTION}/records/${encodeURIComponent(id)}`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  return data
}

export async function deleteProduct(id: string): Promise<void> {
  await http.delete(
    `/collections/${PB_PRODUCTS_COLLECTION}/records/${encodeURIComponent(id)}`
  )
}
