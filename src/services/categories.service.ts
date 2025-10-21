import { http } from './http'
import { PB_CATEGORIES_COLLECTION, PB_SUBCATEGORIES_COLLECTION } from '@/config/env'
import type { Category, Subcategory } from '@/types/categories'

export async function getCategories(): Promise<Category[]> {
  const { data } = await http.get<{ items: Category[] }>(
    `/collections/${PB_CATEGORIES_COLLECTION}/records`
  )
  return Array.isArray(data?.items) ? data.items : []
}

export async function getSubcategories(): Promise<Subcategory[]> {
  const { data } = await http.get<{ items: Subcategory[] }>(
    `/collections/${PB_SUBCATEGORIES_COLLECTION}/records`
  )
  return Array.isArray(data?.items) ? data.items : []
}