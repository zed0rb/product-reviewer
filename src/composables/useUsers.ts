import { computed } from 'vue'
import { updateUser, changePassword } from '@/services/users.service'
import { authRefresh, loginWithPassword, requestEmailChange } from '@/services/auth.service'
import { useAuthStore } from '@/stores/auth.store'
import type { UpdateUserInput } from '@/services/users.service'
import type { User } from '@/types/auth'

export function useUsers() {
  const auth = useAuthStore()
  const meId = computed(() => auth.user?.id ?? '')
  const identity = computed(() => auth.user?.email || auth.user?.name || '')

  async function updateProfile(id: string, payload: UpdateUserInput): Promise<User> {
    const res = await updateUser(id, payload)
    if (id === meId.value) {
      const refreshed = await authRefresh()
      auth.setSession(refreshed.token, refreshed.record)
    }
    return res
  }

  async function updatePassword(input: { oldPassword: string; password: string; passwordConfirm: string }) {
    if (!meId.value) throw new Error('Not authenticated')
    await loginWithPassword(identity.value, input.oldPassword)
    await changePassword(meId.value, { password: input.password, passwordConfirm: input.passwordConfirm })
    auth.logout()
  }

  async function requestEmailChangeSafe(email: string) {
    const v = (email ?? '').trim()
    if (!v) throw new Error('Email is required.')
    await requestEmailChange(v)
  }

  return { updateProfile, updatePassword, requestEmailChangeSafe, meId }
}
