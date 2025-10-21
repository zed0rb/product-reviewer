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
}
