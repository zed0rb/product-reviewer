<template>
  <section class="section">
    <div class="container">
      <div class="columns is-centered">
        <div class="column is-6-tablet is-5-desktop is-4-widescreen">
          <div class="box">
            <h1 class="title is-4">Verify your email</h1>

            <AsyncBlock
              :loading="loading"
              :error="err || null"
              title="Verification failed"
              :onRetry="tryConfirm"
            >
              <template #default>
                <p class="content" v-if="token && !err">
                  {{
                    email ? `Email ${email} verified successfully.` : 'Email verified successfully.'
                  }}
                </p>

                <div v-if="!token || err" class="content">
                  <p class="mb-2">Didn’t get the email? Resend verification:</p>
                  <form @submit.prevent="onResend" novalidate>
                    <div class="field has-addons">
                      <div class="control is-expanded">
                        <input
                          class="input"
                          type="text"
                          v-model="resendEmail"
                          placeholder="you@example.com"
                          autocomplete="email"
                        />
                      </div>
                      <div class="control">
                        <button
                          class="button is-primary"
                          type="submit"
                          :class="{ 'is-loading': resending }"
                          :disabled="resending || !resendEmail"
                        >
                          Resend
                        </button>
                      </div>
                    </div>
                  </form>
                  <p class="help" v-if="resentOk">Verification email sent.</p>
                </div>

                <div class="buttons mt-3">
                  <router-link :to="{ name: 'login' }" class="button is-primary"
                    >Go to login</router-link
                  >
                </div>
              </template>
            </AsyncBlock>

            <p class="is-size-7 has-text-grey mt-3" v-if="!token && !resentOk">
              Open the verification link from your email to confirm your account.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { confirmVerification, requestVerification } from '@/services/auth.service'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import { useNotifications } from '@/composables/useNotifications'

const route = useRoute()
const { success, error: notifyError } = useNotifications()

const token = String(route.query.token || '')
const email = String(route.query.email || '')
const loading = ref(false)
const err = ref<string | null>(null)

const resendEmail = ref(email)
const resending = ref(false)
const resentOk = ref(false)

async function tryConfirm() {
  if (!token) return
  loading.value = true
  err.value = null
  try {
    await confirmVerification(token)
    success('Email verified!')
  } catch (e) {
    err.value = (e as Error).message || 'Verification failed'
    notifyError(err.value)
  } finally {
    loading.value = false
  }
}

async function onResend() {
  if (!resendEmail.value) return
  resending.value = true
  resentOk.value = false
  try {
    await requestVerification(resendEmail.value)
    resentOk.value = true
    success('Verification email sent.')
  } catch (e) {
    notifyError((e as Error).message || 'Failed to resend verification')
  } finally {
    resending.value = false
  }
}

onMounted(() => {
  if (token) void tryConfirm()
})
</script>
