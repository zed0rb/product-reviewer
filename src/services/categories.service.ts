import { http } from './http'
import { PB_COLLECTIONS} from '@/config/env'
import type { Category, Subcategory } from '@/types/categories'

export async function getCategories(): Promise<Category[]> {
  const { data } = await http.get<{ items: Category[] }>(
    `/collections/${PB_COLLECTIONS.categories}/records`
  )
  return Array.isArray(data?.items) ? data.items : []
}

export async function getSubcategories(): Promise<Subcategory[]> {
  const { data } = await http.get<{ items: Subcategory[] }>(
    `/collections/${PB_COLLECTIONS.subCategories}/records`
  )
  return Array.isArray(data?.items) ? data.items : []
}