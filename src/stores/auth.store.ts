import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/auth'
import {
  loginWithPassword,
  registerUser,
  requestVerification,
  authRefresh,
  setAuthHeader,
} from '@/services/auth.service'

const STORAGE_KEY = 'auth.v1'

type RegisterPayload = {
  email: string
  password: string
  passwordConfirm: string
  name: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'administrator')

  function setSession(nextToken: string, nextUser: User) {
    token.value = nextToken
    user.value = nextUser
    setAuthHeader(nextToken)
    persist()
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: token.value, user: user.value }))
  }

  function restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as { token: string | null; user: User | null }
      token.value = parsed.token || null
      user.value = parsed.user || null
      setAuthHeader(token.value || undefined)
    } catch {
      /* ignore */
    }
  }

  function clear() {
    token.value = null
    user.value = null
    localStorage.removeItem(STORAGE_KEY)
    setAuthHeader(undefined)
  }

  async function login(identity: string, password: string) {
    const res = await loginWithPassword(identity, password)
    setSession(res.token, res.record)
  }

  async function register(input: RegisterPayload) {
    await registerUser({
      email: input.email,
      password: input.password,
      passwordConfirm: input.passwordConfirm,
      name: input.name,
    })
    await requestVerification(input.email)
  }

  function logout() {
    clear()
  }

  let _initPromise: Promise<void> | null = null
  async function initFromStorage(): Promise<void> {
    if (_initPromise) return _initPromise
    _initPromise = (async () => {
      if (token.value && user.value) return
      restore()
      if (!token.value) return
      try {
        const res = await authRefresh()
        setSession(res.token, res.record)
      } catch {
        clear()
      }
    })()
    await _initPromise
    _initPromise = null
  }

  return { user, token, isAuthenticated, isAdmin, login, register, logout, initFromStorage, setSession }
})
