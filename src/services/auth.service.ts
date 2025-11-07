import { http } from './http'
import type { AuthResponse } from '@/types/auth'

export function setAuthHeader(token?: string) {
  if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete http.defaults.headers.common.Authorization
}

export async function loginWithPassword(identity: string, password: string): Promise<AuthResponse> {
  const trimmed = (identity ?? '').trim()
  if (!trimmed) return Promise.reject(new Error('Email or name is required'))
  const r = await http
    .post<AuthResponse>('/collections/users/auth-with-password', { identity: trimmed, password })
  return r.data
}

export type RegisterInput = { email: string; password: string; passwordConfirm: string; name: string }

export async function registerUser(input: RegisterInput): Promise<{ id: string }> {
  const payload = { ...input, role: 'user' as const }
  const r = await http.post<{ id: string} >('/collections/users/records', payload)
  return r.data
}

export async function confirmVerification(token: string): Promise<void> {
  await http.post('/collections/users/confirm-verification', { token })
}

export async function requestVerification(email: string): Promise<void> {
  await http.post('/collections/users/request-verification', { email })
}

export async function requestEmailChange(newEmail: string): Promise<void> {
  await http.post('/collections/users/request-email-change', { newEmail })
}

export async function confirmEmailChange(token: string, password: string): Promise<void> {
  await http.post('/collections/users/confirm-email-change', { token, password })
}

export async function authRefresh(): Promise<AuthResponse> {
  const r = await http.post<AuthResponse>('/collections/users/auth-refresh')
  return r.data
}
