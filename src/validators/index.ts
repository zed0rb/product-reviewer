import { http } from '@/services/http'
function esc(v: string) { return v.replace(/"/g, '\\"') }

const cache = new Map<string, boolean>()
async function cached(key: string, fn: (v: string) => Promise<boolean>, v: string) {
  const k = `${key}:${(v ?? '').trim().toLowerCase()}`
  if (cache.has(k)) return cache.get(k)!
  const ok = await fn(v)
  cache.set(k, ok)
  return ok
}

async function emailAvailable(email: string): Promise<boolean> {
  const value = (email ?? '').trim()
  if (!value) return false
  try {
    const { data } = await http.get(`/collections/users/records`, {
      params: { page: 1, perPage: 1, filter: `email = "${esc(value)}"`, fields: 'id' },
    })
    const items = Array.isArray(data?.items) ? data.items : []
    return items.length === 0
  } catch {
    return true
  }
}

async function nameAvailable(name: string): Promise<boolean> {
  const value = (name ?? '').trim()
  if (!value) return false
  try {
    const { data } = await http.get(`/collections/users/records`, {
      params: { page: 1, perPage: 1, filter: `name = "${esc(value)}"`, fields: 'id' },
    })
    const items = Array.isArray(data?.items) ? data.items : []
    return items.length === 0
  } catch {
    return true
  }
}

export const validateUniqueEmail = (v?: string | null) =>
  v ? cached('email', emailAvailable, v) : false

export const validateUniqueName = (v?: string | null) =>
  v ? cached('name', nameAvailable, v) : false

export function validatePasswordMinLength(v?: string | null, min = 8): boolean {
  return typeof v === 'string' && v.length >= min
}