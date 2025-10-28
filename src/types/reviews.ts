import type { User } from '@/types/users'

export interface Review {
  id: string
  user_id: string
  product_id: string
  review: string
  evualation: number
  created: string
  updated: string
  expand?: {
    user_id?: User
    [k: string]: unknown
  }
}