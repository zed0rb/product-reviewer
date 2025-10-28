import type { Category, Subcategory } from '@/types/categories'

export interface Product {
  id: string
  name: string
  short_description: string
  description: string
  cover_image: string
  images?: string[]
  files?: string[]
  category_id: string
  sub_category_id?: string
  created: string
  updated: string
  expand?: {
    category_id?: Category
    sub_category_id?: Subcategory
    [k: string]: unknown
  }
}
