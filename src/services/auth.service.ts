// src/services/auth.service.ts
import { http } from './http'
import type { AuthResponse } from '@/types/auth'
import { findEmailByIdentity } from './users.service'

export function setAuthHeader(token?: string) {
  if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete http.defaults.headers.common.Authorization
}

export async function loginWithPassword(identity: string, password: string): Promise<AuthResponse> {
  const resolved = await findEmailByIdentity(identity)

  try {
    const { data } = await http.post<AuthResponse>(
      `/collections/users/auth-with-password`,
      { identity: resolved, password },
    )
    return data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (e: any) {
    const serverMsg: string | undefined = e?.response?.data?.message
    const friendly =
      serverMsg && serverMsg.toLowerCase().includes('verify')
        ? serverMsg
        : 'Invalid email/name or password.'
    throw new Error(friendly)
  }
}

export type RegisterInput = {
  email: string
  password: string
  passwordConfirm: string
  name: string
}

export async function registerUser(input: RegisterInput): Promise<{ id: string }> {
  const payload = { ...input, role: 'user' as const }
  const { data } = await http.post<{ id: string }>(`/collections/users/records`, payload)
  return data
}

export async function confirmVerification(token: string): Promise<void> {
  await http.post(`/collections/users/confirm-verification`, { token })
}
export async function requestVerification(email: string): Promise<void> {
  await http.post(`/collections/users/request-verification`, { email })
}
export async function requestEmailChange(newEmail: string): Promise<void> {
  await http.post(`/collections/users/request-email-change`, { newEmail })
}
export async function confirmEmailChange(token: string): Promise<void> {
  await http.post(`/collections/users/confirm-email-change`, { token })
}
export async function authRefresh(): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>(`/collections/users/auth-refresh`)
  return data
}
