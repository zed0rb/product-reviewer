<template>
  <section class="section">
    <div class="container">
      <div class="columns is-centered">
        <div class="column is-6-tablet is-5-desktop is-4-widescreen">
          <div class="box">
            <h1 class="title is-4">Create account</h1>

            <article v-if="formError" class="message is-danger is-small" role="alert">
              <div class="message-body">{{ formError }}</div>
            </article>

            <form @submit.prevent="onSubmit" novalidate>
              <AuthFormField
                name="email"
                label="Email"
                type="text"
                placeholder="you@example.com"
                autocomplete="email"
              >
                <template #left>📧</template>
              </AuthFormField>

              <AuthFormField
                name="name"
                label="Full name"
                type="text"
                placeholder="Your name"
                autocomplete="name"
              >
                <template #left>👤</template>
              </AuthFormField>

              <AuthFormField
                name="password"
                label="Password"
                type="password"
                placeholder="At least 8 characters"
                autocomplete="new-password"
              >
                <template #left>🔒</template>
              </AuthFormField>

              <AuthFormField
                name="passwordConfirm"
                label="Confirm password"
                type="password"
                placeholder="Repeat your password"
                autocomplete="new-password"
              >
                <template #left>✅</template>
              </AuthFormField>

              <div class="field mt-4">
                <div class="control">
                  <button
                    class="button is-primary is-fullwidth"
                    :class="{ 'is-loading': isSubmitting }"
                    type="submit"
                    :disabled="isSubmitting || isValidating || !meta.valid || !allFilled"
                  >
                    Sign up
                  </button>
                </div>
              </div>
            </form>

            <p class="is-size-7 has-text-grey mt-3">
              Already have an account?
              <router-link :to="{ name: 'login' }">Log in</router-link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { isAxiosError } from 'axios'
import AuthFormField from '@/components/auth/AuthFormField.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useNotifications } from '@/composables/useNotifications'
import { registerSchema, type RegisterForm } from '@/validation/schemas'

type PBFieldError = { code?: string; message?: string }
type PBErrorPayload = { message?: string; data?: Record<string, PBFieldError> }

const router = useRouter()
const { success, error: notifyError } = useNotifications()
const auth = useAuthStore()
const formError = ref('')

const { handleSubmit, isSubmitting, isValidating, meta, values, resetForm, setFieldError, validate } =
  useForm<RegisterForm>({
    validationSchema: registerSchema,
    initialValues: { email: '', name: '', password: '', passwordConfirm: '' },
    validateOnMount: false,
  })

let t: number | undefined
watch(values, () => { clearTimeout(t); t = window.setTimeout(() => { void validate() }, 250) }, { deep: true })

const allFilled = computed(() => !!values.email && !!values.name && !!values.password && !!values.passwordConfirm)

function setFriendlyPBErrors(err: unknown): string {
  if (isAxiosError(err) && !err.response) return 'Can’t reach server. Please try again.'
  if (isAxiosError(err) && (err.response!.status ?? 0) >= 500) return 'Server error. Please try again.'
  if (!isAxiosError(err)) return (err as Error)?.message || 'Failed to create account.'

  const payload = (err.response?.data as PBErrorPayload | undefined) ?? {}
  const data = payload.data ?? {}
  const normalize = (msg?: string) => (msg && msg.toLowerCase().includes('unique') ? undefined : msg)

  const emailMsg = normalize(data.email?.message)
  if (data.email && !emailMsg) setFieldError('email', 'This email is already registered.')
  else if (emailMsg) setFieldError('email', emailMsg)

  const nameMsg = normalize(data.name?.message)
  if (data.name && !nameMsg) setFieldError('name', 'This name is already taken.')
  else if (nameMsg) setFieldError('name', nameMsg)

  if (data.password?.message) setFieldError('password', data.password.message)
  if ((data as Record<string, PBFieldError>)?.passwordConfirm?.message)
    setFieldError('passwordConfirm', (data as Record<string, PBFieldError>).passwordConfirm!.message)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return emailMsg || nameMsg || data.password?.message || (data as any)?.passwordConfirm?.message
    ? 'Please fix the highlighted fields and try again.'
    : (payload.message || 'Failed to create account.')
}

const onSubmit = handleSubmit(async (form) => {
  formError.value = ''
  try {
    await auth.register(form)
    resetForm()
    success('Account created. Check your email to verify.')
    router.push({ name: 'verify', query: { email: form.email } })
  } catch (err) {
    formError.value = setFriendlyPBErrors(err)
    notifyError(formError.value)
  }
})
</script>