import { http } from './http'
import { PB_COLLECTIONS } from '@/config/env'
import type { Review } from '@/types/reviews'

type PBList<T> = { page: number; perPage: number; totalItems: number; items: T[] }

export async function listReviews(
  productId: string,
  page = 1,
  perPage = 10
): Promise<PBList<Review>> {
  const filter = `product_id = "${productId}"`
  const { data } = await http.get<PBList<Review>>(
    `/collections/${PB_COLLECTIONS.reviews}/records`,
    { params: { page, perPage, filter, expand: 'user_id' } }
  )
  return {
    page: data?.page ?? page,
    perPage: data?.perPage ?? perPage,
    totalItems: data?.totalItems ?? 0,
    items: Array.isArray(data?.items) ? data.items : [],
  }
}

export async function deleteReview(id: string): Promise<void> {
  await http.delete(`/collections/${PB_COLLECTIONS.reviews}/records/${encodeURIComponent(id)}`)
}
