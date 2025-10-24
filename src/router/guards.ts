import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { useProducts } from '@/composables/useProducts'

export async function productExistsGuard(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
) {
  const id = String(to.params.id || '')
  if (!id) return next({ name: 'not-found' })

  try {
    const { fetchOne } = useProducts()
    await fetchOne(id)
    next()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (e: any) {
    const status = e?.response?.status
    if (status === 404) return next({ name: 'not-found' })
    next(false)
  }
}
