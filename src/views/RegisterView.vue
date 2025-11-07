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
import AuthFormField from '@/components/auth/AuthFormField.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useNotifications } from '@/composables/useNotifications'
import { registerSchema, type RegisterForm } from '@/validation/schemas'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'

const router = useRouter()
const { success, error: notifyError } = useNotifications()
const auth = useAuthStore()
const formError = ref('')

const {
  handleSubmit,
  isSubmitting,
  isValidating,
  meta,
  values,
  resetForm,
  setFieldError,
  validate,
} = useForm<RegisterForm>({
  validationSchema: registerSchema,
  initialValues: { email: '', name: '', password: '', passwordConfirm: '' },
  validateOnMount: false,
})

let t: number | undefined
watch(
  values,
  () => {
    clearTimeout(t)
    t = window.setTimeout(() => { void validate() }, 250)
  },
  { deep: true },
)

const allFilled = computed(
  () => !!values.email && !!values.name && !!values.password && !!values.passwordConfirm,
)

const mapPB = usePBErrorMapping((field, msg) => {
  if (field in values) setFieldError(field as keyof RegisterForm, msg)
}, { kind: 'user' })

const onSubmit = handleSubmit(async (form) => {
  formError.value = ''
  try {
    await auth.register(form)
    resetForm()
    success('Account created. Check your email to verify.')
    router.push({ name: 'verify', query: { email: form.email } })
  } catch (err) {
    const banner = mapPB(err)
    if (banner) {
      formError.value = banner
      notifyError(banner)
    } else {
      formError.value = ''
    }
  }
})
</script>
