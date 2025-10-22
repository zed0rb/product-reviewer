export const PB_URL = import.meta.env.VITE_PB_URL

export function pbFileUrl(collection: string, recordId: string, fileName: string): string {
  return `${PB_URL}/api/files/${encodeURIComponent(collection)}/${encodeURIComponent(
    recordId,
  )}/${encodeURIComponent(fileName)}`
}

export const PB_COLLECTIONS = {
  products: 'products',
  users: 'users',
  reviews: 'reviews',
  categories: 'categories',
  subCategories: 'sub_categories',
} as const