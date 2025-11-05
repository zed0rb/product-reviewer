import { http } from './http'
import { PB_COLLECTIONS } from '@/config/env'
import type { Review } from '@/types/reviews'

type PBList<T> = { page: number; perPage: number; totalItems: number; items: T[] }

export async function listReviews(
  productId: string,
  page = 1,
  perPage = 10,
): Promise<PBList<Review>> {
  const filter = `product_id = "${productId}"`
  const { data } = await http.get<PBList<Review>>(
    `/collections/${PB_COLLECTIONS.reviews}/records`,
    { params: { page, perPage, filter, expand: 'user_id' } },
  )
  return {
    page: data?.page ?? page,
    perPage: data?.perPage ?? perPage,
    totalItems: data?.totalItems ?? 0,
    items: Array.isArray(data?.items) ? data.items : [],
  }
}

export async function getMyReview(productId: string, userId: string): Promise<Review | null> {
  const filter = `product_id = "${productId}" && user_id = "${userId}"`
  const { data } = await http.get<PBList<Review>>(
    `/collections/${PB_COLLECTIONS.reviews}/records`,
    { params: { page: 1, perPage: 1, filter, expand: 'user_id' } }
  )
  const items = Array.isArray(data?.items) ? data.items : []
  return (items[0] ?? null)
}

export async function createReview(input: {
  product_id: string
  user_id: string
  evualation: number
  review: string
}): Promise<Review> {
  const { data } = await http.post<Review>(`/collections/${PB_COLLECTIONS.reviews}/records`, input)
  return data
}

export async function updateReview(
  id: string,
  input: { evualation: number; review: string },
): Promise<Review> {
  const { data } = await http.patch<Review>(
    `/collections/${PB_COLLECTIONS.reviews}/records/${encodeURIComponent(id)}`,
    input,
  )
  return data
}

export async function deleteReview(id: string): Promise<void> {
  await http.delete(`/collections/${PB_COLLECTIONS.reviews}/records/${encodeURIComponent(id)}`)
}


export async function deleteReviewsByProduct(productId: string): Promise<number> {
  let deleted = 0
  let page = 1
  const perPage = 200
  while (true) {
    const res = await listReviews(productId, page, perPage)
    if (!res.items.length) break
    await Promise.all(res.items.map(r => deleteReview(r.id)))
    deleted += res.items.length
    if (res.items.length < res.perPage) break
    page += 1
  }
  return deleted
}