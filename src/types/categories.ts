export interface Category {
  id: string
  name: string
  created?: string
  updated?: string
}

export interface Subcategory {
  id: string
  name: string
  category_id: string
  created?: string
  updated?: string
}