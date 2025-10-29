import { http } from './http'

function esc(v: string) { return v.replace(/"/g, '\\"') }
function norm(v?: string | null) { return (v ?? '').trim() }

type BaseUser = { id: string; email: string; name?: string }
type PBList<T> = { page: number; perPage: number; totalItems: number; items: T[] }

async function fetchOne<T>(filter: string, fields = 'id'): Promise<T | null> {
  const { data } = await http.get<PBList<T>>(`/collections/users/records`, {
    params: { page: 1, perPage: 1, filter, fields },
  })
  const items = Array.isArray(data?.items) ? data.items : []
  return (items[0] as T | undefined) ?? null
}

export async function getUserByExactName(name: string): Promise<BaseUser | null> {
  const value = norm(name)
  if (!value) return null
  try {
    const exact = await fetchOne(`name = "${esc(value)}"`, 'id,email,name')
    if (exact) return exact as BaseUser

    const { data } = await http.get(`/collections/users/records`, {
      params: { page: 1, perPage: 5, filter: `name ~ "${esc(value)}"`, fields: 'id,email,name' },
    })
    const items = (Array.isArray(data?.items) ? data.items : []) as BaseUser[]
    const ci = items.find(u => (u.name ?? '').trim().toLowerCase() === value.toLowerCase())
    return ci ?? null
  } catch {
    return null
  }
}

export async function findEmailByIdentity(identity: string): Promise<string | null> {
  const v = norm(identity)
  if (!v) return null
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  if (isEmail) return v
  const u = await getUserByExactName(v)
  return u?.email ?? null
}