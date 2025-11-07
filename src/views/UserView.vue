<template>
  <section class="section">
    <h1 class="title">My Account</h1>

    <AsyncBlock
      :loading="booting"
      :error="err || null"
      title="Failed to load account"
      :onRetry="refresh"
    >
      <div v-if="me" class="tabs is-boxed">
        <ul>
          <li :class="{ 'is-active': tab === 'info' }">
            <a @click="tab = 'info'">User Information</a>
          </li>
          <li :class="{ 'is-active': tab === 'password' }">
            <a @click="tab = 'password'">Change Password</a>
          </li>
        </ul>
      </div>

      <div v-if="me">
        <UserInfoCard
          v-if="tab === 'info'"
          ref="infoRef"
          :user="me"
          @submitProfile="onSubmitProfile"
          @requestEmailChange="onRequestEmailChange"
        />
        <ChangePasswordForm
          v-else
          ref="pwFormRef"
          @submit="onSubmitPassword"
        />
      </div>
    </AsyncBlock>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import UserInfoCard from '@/components/user/UserInfoCard.vue'
import type { UserInfoCardExposed } from '@/components/user/UserInfoCard.vue'
import ChangePasswordForm from '@/components/user/ChangePasswordForm.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useUsers } from '@/composables/useUsers'
import { useNotifications } from '@/composables/useNotifications'

const router = useRouter()
const auth = useAuthStore()
const { updateProfile, updatePassword, requestEmailChangeSafe } = useUsers()
const { success, error: notifyError } = useNotifications()

const booting = ref(false)
const err = ref<string | null>(null)
const tab = ref<'info' | 'password'>('info')
const me = computed(() => auth.user)

const infoRef = ref<UserInfoCardExposed | null>(null)
const pwFormRef = ref<InstanceType<typeof ChangePasswordForm> | null>(null)

async function refresh() {
  err.value = null
  booting.value = true
  try {
    await auth.initFromStorage()
  } catch (e) {
    err.value = (e as Error).message || 'Failed to load account'
  } finally {
    booting.value = false
  }
}

async function onSubmitProfile(fd: FormData) {
  if (!me.value) return
  try {
    const name = String(fd.get('name') || '')
    const raw = fd.get('avatar')
    const avatar = raw === '' ? null : (raw instanceof File ? raw : undefined)

    await updateProfile(me.value.id, { name, avatar })
    success('Profile updated.')
    infoRef.value?.closeEdit()
  } catch (e) {
    infoRef.value?.applyPBErrors?.(e)
    notifyError((e as Error).message || 'Failed to update profile.')
  }
}

async function onRequestEmailChange(email: string) {
  try {
    await requestEmailChangeSafe(email)
    success('Email change requested. Check your inbox.')
    infoRef.value?.closeEmail?.()
    await router.push({ name: 'verify', query: { kind: 'email-change', email } })
  } catch (e) {
    notifyError((e as Error).message || 'Failed to request email change.')
  }
}

async function onSubmitPassword(v: { oldPassword: string; password: string; passwordConfirm: string }) {
  try {
    await updatePassword(v)
    success('Password changed. Please log in again.')
    await router.push({ name: 'login' })
  } catch (e: unknown) {
    const anyErr = e as { message?: string; field?: string }
    const msg = String(anyErr?.message || '')
    if (anyErr?.field === 'oldPassword' || /invalid|wrong|authenticate/i.test(msg)) {
      pwFormRef.value?.setFieldError('oldPassword', 'Current password is incorrect.')
      return
    }
    notifyError(msg || 'Failed to change password.')
  }
}

void refresh()
</script>
