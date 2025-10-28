import { ref } from 'vue'
import { listReviews } from '@/services/reviews.service'

export function useProductRating() {
  const avg = ref<number | null>(null)
  const count = ref(0)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function loadRating(productId: string) {
    loading.value = true
    error.value = null
    try {
      const first = await listReviews(productId, 1)
      const all = first.items
      const sum = all.reduce((s, r) => s + (Number(r.evualation) || 0), 0)
      count.value = first.totalItems
      avg.value = count.value > 0 ? Number((sum / all.length).toFixed(1)) : null
    } catch (e) {
      error.value = (e as Error).message
      avg.value = null
      count.value = 0
      throw e
    } finally {
      loading.value = false
    }
  }

  return { avg, count, loading, error, loadRating }
}
