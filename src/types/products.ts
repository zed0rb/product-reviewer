export interface Product {
  id: string
  name: string
  shortDescription: string
  description: string
  coverUrl: string
  imageUrls: string[]
  pdfUrls: string[]
  categoryId: string
  subcategoryId?: string
}