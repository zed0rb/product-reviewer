<template>
  <section class="section">
    <div class="container">
      <div class="columns is-centered">
        <div class="column is-6-tablet is-5-desktop is-4-widescreen">
          <div class="box">
            <h1 class="title is-4">
              {{ isEmailChange ? 'Confirm your new email' : 'Verify your email' }}
            </h1>

            <AsyncBlock
              :loading="loading"
              :error="err || null"
              :title="isEmailChange ? 'Email change failed' : 'Verification failed'"
              :onRetry="tryConfirm"
            >
              <template #default>
                <p class="content" v-if="confirmedOk">
                  {{
                    isEmailChange
                      ? (email ? `New email ${email} confirmed successfully.` : 'New email confirmed successfully.')
                      : (email ? `Email ${email} verified successfully.` : 'Email verified successfully.')
                  }}
                </p>

                <div v-if="!confirmedOk && token && isEmailChange" class="content">
                  <form @submit.prevent="onConfirmEmailChange" novalidate>
                    <div class="field">
                      <label class="label is-size-7 has-text-weight-normal">Current password</label>
                      <input
                        v-model="password"
                        class="input"
                        type="password"
                        autocomplete="current-password"
                        :class="{ 'is-danger': tried && !password }"
                      />
                      <p class="help is-danger" v-if="tried && !password">Password is required to confirm.</p>
                    </div>
                    <div class="is-flex is-justify-content-flex-end mt-3">
                      <button class="button is-primary" type="submit" :class="{ 'is-loading': loading }" :disabled="loading || !password">
                        Confirm email change
                      </button>
                    </div>
                  </form>
                  <p class="is-size-7 has-text-grey mt-2">You will be signed out after confirmation.</p>
                </div>

                <div v-if="!confirmedOk && (!token || err)" class="content">
                  <p class="mb-2">
                    {{ isEmailChange ? 'Didn’t get the email? Resend the email change link:' : 'Didn’t get the email? Resend verification:' }}
                  </p>

                  <form @submit.prevent="onResend" novalidate>
                    <div class="field has-addons">
                      <div class="control is-expanded">
                        <label class="is-sr-only" for="resend-email">Email</label>
                        <input
                          id="resend-email"
                          class="input"
                          type="email"
                          v-model.trim="resendEmail"
                          placeholder="you@example.com"
                          autocomplete="email"
                          :class="{ 'is-danger': resendTried && !isEmailValid }"
                        />
                      </div>
                      <div class="control">
                        <button
                          class="button is-primary"
                          type="submit"
                          :class="{ 'is-loading': resending }"
                          :disabled="resending || !isEmailValid"
                        >
                          Resend
                        </button>
                      </div>
                    </div>
                    <p class="help is-danger" v-if="resendTried && !isEmailValid">Enter a valid email.</p>
                    <p class="help" v-if="resentOk">Email sent.</p>
                  </form>
                </div>

                <div class="buttons mt-3">
                  <router-link :to="{ name: 'login' }" class="button is-primary">Go to login</router-link>
                </div>
              </template>
            </AsyncBlock>

            <p class="is-size-7 has-text-grey mt-3" v-if="!token && !resentOk">
              {{ isEmailChange ? 'Open the confirmation link sent to your new email address to complete the change.' : 'Open the verification link from your email to confirm your account.' }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  confirmVerification,
  requestVerification,
  requestEmailChange,
  confirmEmailChange,
} from '@/services/auth.service'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import { useNotifications } from '@/composables/useNotifications'
import { useAuthStore } from '@/stores/auth.store'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { success, error: notifyError } = useNotifications()

const kind = ref<string>(String(route.query.kind || 'signup-verify'))
const isEmailChange = computed(() => kind.value === 'email-change')

const token = ref<string>(String(route.query.token || ''))
const email = ref<string>(String(route.query.email || ''))

const loading = ref(false)
const err = ref<string | null>(null)
const confirmedOk = ref(false)

const resendEmail = ref<string>(email.value)
const resending = ref(false)
const resentOk = ref(false)
const resendTried = ref(false)

const password = ref('')
const tried = ref(false)

const isEmailValid = computed(() => {
  const v = (resendEmail.value || '').trim()
  return !!v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
})

async function tryConfirm() {
  if (!token.value) return
  loading.value = true
  err.value = null
  confirmedOk.value = false
  try {
    if (isEmailChange.value) {
      return
    }
    await confirmVerification(token.value)
    success('Email verified!')
    confirmedOk.value = true
  } catch (e) {
    err.value = (e as Error).message || (isEmailChange.value ? 'Email change failed' : 'Verification failed')
    notifyError(err.value)
  } finally {
    loading.value = false
  }
}

async function onConfirmEmailChange() {
  tried.value = true
  if (!password.value || !token.value) return
  loading.value = true
  err.value = null
  try {
    await confirmEmailChange(token.value, password.value)
    success('Email change confirmed. Please log in again.')
    confirmedOk.value = true
    auth.logout()
    await router.push({ name: 'login' })
  } catch (e) {
    err.value = (e as Error).message || 'Email change failed'
    notifyError(err.value)
  } finally {
    loading.value = false
  }
}

async function onResend() {
  resendTried.value = true
  if (!isEmailValid.value) return
  resending.value = true
  resentOk.value = false
  try {
    if (isEmailChange.value) await requestEmailChange(resendEmail.value)
    else await requestVerification(resendEmail.value)
    resentOk.value = true
    success('Email sent.')
  } catch (e) {
    notifyError((e as Error).message || 'Failed to resend email')
  } finally {
    resending.value = false
  }
}

onMounted(() => { if (token.value) void tryConfirm() })

watch(() => route.query, () => {
  kind.value = String(route.query.kind || 'signup-verify')
  token.value = String(route.query.token || '')
  email.value = String(route.query.email || '')
  resendEmail.value = email.value
  password.value = ''
  tried.value = false
  if (token.value) void tryConfirm()
})
</script>
