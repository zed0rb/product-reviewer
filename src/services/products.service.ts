// src/services/products.service.ts
import { http } from './http'
import { PB_COLLECTIONS } from '@/config/env'
import type { Product } from '@/types/products'
import { isAxiosError } from 'axios'

export type ProductListParams = {
  search?: string
  categoryId?: string
  subcategoryId?: string
  page?: number
  perPage?: number
}

function esc(q: string) {
  return q.trim().replace(/"/g, '\\"')
}

function buildFilter({ search, categoryId, subcategoryId }: ProductListParams): string | undefined {
  const parts: string[] = []
  if (search && search.trim()) {
    const s = esc(search)
    parts.push(`(name ~ "${s}" || short_description ~ "${s}" || description ~ "${s}")`)
  }
  if (categoryId && categoryId.trim()) parts.push(`(category_id = "${esc(categoryId)}")`)
  if (subcategoryId && subcategoryId.trim())
    parts.push(`(sub_category_id = "${esc(subcategoryId)}")`)
  return parts.length ? parts.join(' && ') : undefined
}

const EXPAND_REL = 'category_id, sub_category_id'

function mapProductErr(e: unknown, fallback = 'Request failed'): Error {
  if (isAxiosError(e)) {
    if (!e.response) return new Error('Can’t reach server. Please try again.')
    const status = e.response.status ?? 0
    if (status === 401 || status === 403)
      return new Error('You must be an administrator to perform this action.')
    if (status >= 500) return new Error('Server error. Please try again.')
    const msg = (e.response.data as { message?: string } | undefined)?.message
    return new Error(msg || fallback)
  }
  return new Error(fallback)
}

export async function getProducts(params: ProductListParams = {}): Promise<{
  items: Product[]
  page: number
  perPage: number
  totalItems: number
}> {
  const { page = 1, perPage = 10 } = params
  const filter = buildFilter(params)

  try {
    const { data } = await http.get<{
      page: number
      perPage: number
      totalItems: number
      items: Product[]
    }>(`/collections/${PB_COLLECTIONS.products}/records`, {
      params: { page, perPage, expand: EXPAND_REL, ...(filter ? { filter } : {}) },
    })

    return {
      items: Array.isArray(data?.items) ? data.items : [],
      page: data?.page ?? page,
      perPage: data?.perPage ?? perPage,
      totalItems: data?.totalItems ?? 0,
    }
  } catch (e) {
    throw mapProductErr(e, 'Failed to load products')
  }
}

export async function getProduct(id: string): Promise<Product> {
  try {
    const { data } = await http.get<Product>(
      `/collections/${PB_COLLECTIONS.products}/records/${encodeURIComponent(id)}`,
      { params: { expand: EXPAND_REL } },
    )
    return data
  } catch (e) {
    throw mapProductErr(e, 'Failed to load product')
  }
}

export async function createProduct(form: FormData): Promise<Product> {
  try {
    const { data } = await http.post<Product>(
      `/collections/${PB_COLLECTIONS.products}/records`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  } catch (e) {
    throw mapProductErr(e, 'Failed to create product')
  }
}

export async function updateProduct(id: string, form: FormData): Promise<Product> {
  try {
    const { data } = await http.patch<Product>(
      `/collections/${PB_COLLECTIONS.products}/records/${encodeURIComponent(id)}`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  } catch (e) {
    throw mapProductErr(e, 'Failed to update product')
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await http.delete(`/collections/${PB_COLLECTIONS.products}/records/${encodeURIComponent(id)}`)
  } catch (e) {
    throw mapProductErr(e, 'Failed to delete product')
  }
}

export async function patchProductFields(
  id: string,
  patch: Partial<Pick<Product, 'category_id' | 'sub_category_id'>>,
): Promise<void> {
  try {
    await http.patch(
      `/collections/${PB_COLLECTIONS.products}/records/${encodeURIComponent(id)}`,
      patch,
    )
  } catch (e) {
    throw mapProductErr(e, 'Failed to patch product')
  }
}

export async function reassignCategoryForSubcategory(
  subcategoryId: string,
  newCategoryId: string,
): Promise<number> {
  const perPage = 200
  const batchSize = 8
  let page = 1
  let totalItems = 0
  let updated = 0

  async function processPage(items: Array<Pick<Product, 'id' | 'category_id'>>) {
    for (let i = 0; i < items.length; i += batchSize) {
      const slice = items.slice(i, i + batchSize)
      await Promise.all(
        slice.map(async (p) => {
          if (p.category_id !== newCategoryId) {
            await patchProductFields(p.id, { category_id: newCategoryId })
            updated += 1
          }
        }),
      )
    }
  }

  while (true) {
    const { data } = await http.get<{
      page: number
      perPage: number
      totalItems: number
      items: Array<Pick<Product, 'id' | 'category_id'>>
    }>(`/collections/${PB_COLLECTIONS.products}/records`, {
      params: {
        page,
        perPage,
        filter: `sub_category_id = "${subcategoryId}"`,
        fields: 'id,category_id',
      },
    })

    const items = Array.isArray(data?.items) ? data.items : []
    totalItems = data?.totalItems ?? totalItems

    if (items.length > 0) {
      await processPage(items)
    }

    const totalPages = Math.max(1, Math.ceil((data?.totalItems ?? 0) / perPage))
    page += 1
    if (items.length === 0 || page > totalPages) break
  }

  return updated
}
