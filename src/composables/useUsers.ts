import { computed } from 'vue'
import { updateUser, changePassword } from '@/services/users.service'
import { authRefresh, loginWithPassword, requestEmailChange } from '@/services/auth.service'
import { useAuthStore } from '@/stores/auth.store'
import type { UpdateUserInput } from '@/services/users.service'
import type { User } from '@/types/auth'
import { friendlyHttpMessage } from '@/composables/usePBErrorMapping'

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

  async function updatePassword(input: {
    oldPassword: string
    password: string
    passwordConfirm: string
  }) {
    if (!meId.value) throw new Error('Not authenticated')

    try {
      await loginWithPassword(identity.value, input.oldPassword)
    } catch (e) {
      const msg = friendlyHttpMessage(
        e,
        'Failed to authenticate.',
        { contains: [['authenticate', 'Current password is incorrect.']] },
      )
      const err = new Error(msg)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(err as any).field = 'oldPassword'
      throw err
    }

    try {
      await changePassword(meId.value, {
        password: input.password,
        passwordConfirm: input.passwordConfirm,
      })
    } catch (e) {
      throw new Error(friendlyHttpMessage(e, 'Failed to change password.'))
    }

    auth.logout()
  }

  async function requestEmailChangeSafe(email: string) {
    const v = (email ?? '').trim()
    if (!v) throw new Error('Email is required.')
    try {
      await requestEmailChange(v)
    } catch (e) {
      throw new Error(
        friendlyHttpMessage(e, 'Failed to request email change.', {
        }),
      )
    }
  }

  return { updateProfile, updatePassword, requestEmailChangeSafe, meId }
}
