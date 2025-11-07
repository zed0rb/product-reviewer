import { http } from './http'
import type { User } from '@/types/auth'
import { PB_COLLECTIONS } from '@/config/env'

export type UpdateUserInput = { name?: string; avatar?: File | null | undefined }

export async function updateUser(id: string, input: UpdateUserInput): Promise<User> {
  const fd = new FormData()
  if (typeof input.name === 'string') fd.set('name', input.name.trim())
  if (input.avatar === null) fd.set('avatar', '')
  else if (input.avatar instanceof File) fd.set('avatar', input.avatar, input.avatar.name)
  const { data } = await http.patch<User>(
    `/collections/${PB_COLLECTIONS.users}/records/${encodeURIComponent(id)}`,
    fd,
  )
  return data
}

export async function changePassword(
  id: string,
  payload: { password: string; passwordConfirm: string },
): Promise<void> {
  await http.patch(
    `/collections/${PB_COLLECTIONS.users}/records/${encodeURIComponent(id)}`,
    { password: payload.password, passwordConfirm: payload.passwordConfirm },
  )
}
