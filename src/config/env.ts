export const PB_URL = import.meta.env.VITE_PB_URL
export const PB_PRODUCTS_COLLECTION = import.meta.env.VITE_PB_PRODUCTS_COLLECTION
export const PB_USERS_COLLECTION = import.meta.env.VITE_PB_USERS_COLLECTION
export const PB_REVIEWS_COLLECTION = import.meta.env.VITE_PB_REVIEWS_COLLECTION
export const PB_CATEGORIES_COLLECTION = import.meta.env.VITE_PB_CATEGORIES_COLLECTION
export const PB_SUBCATEGORIES_COLLECTION = import.meta.env.VITE_PB_SUBCATEGORIES_COLLECTION

export function pbFileUrl(collection: string, recordId: string, fileName: string): string {
  return `${PB_URL}/api/files/${encodeURIComponent(collection)}/${encodeURIComponent(
    recordId,
  )}/${encodeURIComponent(fileName)}`
}