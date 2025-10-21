import { http } from './http'
import { PB_PRODUCTS_COLLECTION } from '@/config/env'
import type { Product } from '@/types/products'

function buildSearchFilter(q: string): string {
  const s = q.trim().replace(/"/g, '\\"')
  return `(name ~ "${s}" || short_description ~ "${s}" || description ~ "${s}")`
}

export async function getProducts(search?: string): Promise<Product[]> {
  const params: Record<string, string> = {}
  if (search && search.trim()) params.filter = buildSearchFilter(search)

  const { data } = await http.get<{ items: Product[] }>(
    `/collections/${PB_PRODUCTS_COLLECTION}/records`,
    { params }
  )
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
