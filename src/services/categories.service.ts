import { http } from './http'
import { PB_COLLECTIONS } from '@/config/env'
import type { Category, Subcategory } from '@/types/categories'
import { mapPBDeleteError } from '@/composables/usePBErrorMapping'

export async function getCategories(): Promise<Category[]> {
  const { data } = await http.get<{ items: Category[] }>(
    `/collections/${PB_COLLECTIONS.categories}/records`,
  )
  return Array.isArray(data?.items) ? data.items : []
}

export async function getSubcategories(): Promise<Subcategory[]> {
  const { data } = await http.get<{ items: Subcategory[] }>(
    `/collections/${PB_COLLECTIONS.subCategories}/records`,
  )
  return Array.isArray(data?.items) ? data.items : []
}

export async function createCategory(input: { name: string }): Promise<Category> {
  const { data } = await http.post<Category>(
    `/collections/${PB_COLLECTIONS.categories}/records`,
    input,
  )
  return data
}

export async function updateCategory(id: string, input: { name: string }): Promise<Category> {
  const { data } = await http.patch<Category>(
    `/collections/${PB_COLLECTIONS.categories}/records/${encodeURIComponent(id)}`,
    input,
  )
  return data
}

export async function deleteCategory(id: string): Promise<void> {
  const safeId = encodeURIComponent(String(id || '').trim())
  if (!safeId) throw new Error('Invalid category id.')
  try {
    await http.delete(`/collections/${PB_COLLECTIONS.categories}/records/${safeId}`)
  } catch (e) {
    throw mapPBDeleteError(e, { kind: 'category' })
  }
}

export async function createSubcategory(input: {
  name: string
  category_id: string
}): Promise<Subcategory> {
  const { data } = await http.post<Subcategory>(
    `/collections/${PB_COLLECTIONS.subCategories}/records`,
    input,
  )
  return data
}

export async function updateSubcategory(
  id: string,
  input: { name: string; category_id: string },
): Promise<Subcategory> {
  const { data } = await http.patch<Subcategory>(
    `/collections/${PB_COLLECTIONS.subCategories}/records/${encodeURIComponent(id)}`,
    input,
  )
  return data
}

export async function deleteSubcategory(id: string): Promise<void> {
  const safeId = encodeURIComponent(String(id || '').trim())
  if (!safeId) throw new Error('Invalid sub-category id.')
  try {
    await http.delete(`/collections/${PB_COLLECTIONS.subCategories}/records/${safeId}`)
  } catch (e) {
    throw mapPBDeleteError(e, { kind: 'sub-category' })
  }
}

export async function countProductsByCategory(categoryId: string): Promise<number> {
  const { data } = await http.get<{ totalItems?: number }>(
    `/collections/${PB_COLLECTIONS.products}/records`,
    { params: { page: 1, perPage: 1, filter: `category_id = "${categoryId}"` } },
  )
  return data?.totalItems ?? 0
}

export async function countProductsBySubcategory(subId: string): Promise<number> {
  const { data } = await http.get<{ totalItems?: number }>(
    `/collections/${PB_COLLECTIONS.products}/records`,
    { params: { page: 1, perPage: 1, filter: `sub_category_id = "${subId}"` } },
  )
  return data?.totalItems ?? 0
}
