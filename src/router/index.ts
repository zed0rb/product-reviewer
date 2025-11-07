import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import { useAuthStore } from '@/stores/auth.store'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.initFromStorage()

  if (auth.isAuthenticated && (to.name === 'login' || to.name === 'register')) {
    return { name: 'products' }
  }

  if (to.meta?.requiresAdmin) {
    if (!auth.isAuthenticated || !auth.isAdmin) {
      return { name: 'products' }
    }
  }

  if (to.meta?.requiresAuth) {
    if (!auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
  }

  return true
})

export default router
