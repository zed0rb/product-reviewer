import { http } from './http'
import type { AuthResponse } from '@/types/auth'
import { isAxiosError } from 'axios'

export function setAuthHeader(token?: string) {
  if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete http.defaults.headers.common.Authorization
}

export async function loginWithPassword(identity: string, password: string): Promise<AuthResponse> {
  const trimmed = (identity ?? '').trim()
  if (!trimmed) throw new Error('Email or name is required')

  try {
    const { data } = await http.post<AuthResponse>(
      `/collections/users/auth-with-password`,
      { identity: trimmed, password },
    )
    return data
  } catch (err: unknown) {
    if (isAxiosError(err)) {
      if (!err.response) throw new Error('Can’t reach server. Please try again.')
      if ((err.response.status ?? 0) >= 500) throw new Error('Server error. Please try again.')
      const serverMsg = (err.response.data as { message?: string } | undefined)?.message ?? ''
      if (serverMsg.toLowerCase().includes('verify')) throw new Error(serverMsg)
      throw new Error('Invalid email/name or password.')
    }
    throw new Error('Login failed. Please try again.')
  }
}

export type RegisterInput = {
  email: string
  password: string
  passwordConfirm: string
  name: string
}

export async function registerUser(input: RegisterInput): Promise<{ id: string }> {
  try {
    const payload = { ...input, role: 'user' as const }
    const { data } = await http.post<{ id: string }>(`/collections/users/records`, payload)
    return data
  } catch (err) {
    if (isAxiosError(err)) {
      if (!err.response) throw new Error('Can’t reach server. Please try again.')
      if ((err.response.status ?? 0) >= 500) throw new Error('Server error. Please try again.')
      throw err // let views map 4xx field errors
    }
    throw new Error('Failed to create account.')
  }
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