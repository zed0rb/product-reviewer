<template>
  <section class="section">
    <div class="container">
      <div class="columns is-centered">
        <div class="column is-5-tablet is-4-desktop is-3-widescreen">
          <div class="box">
            <h1 class="title is-4">Log in</h1>

            <article v-if="formError" class="message is-danger is-small" role="alert">
              <div class="message-body">{{ formError }}</div>
            </article>

            <form @submit.prevent="onSubmit" novalidate>
              <AuthFormField
                name="identity"
                label="Email or name"
                type="text"
                placeholder="you@example.com or your name"
                autocomplete="username"
              >
                <template #left>🔑</template>
              </AuthFormField>

              <AuthFormField
                name="password"
                label="Password"
                type="password"
                placeholder="••••••••"
                autocomplete="current-password"
              >
                <template #left>🔒</template>
              </AuthFormField>

              <div class="field mt-4">
                <div class="control">
                  <button
                    class="button is-primary is-fullwidth"
                    :class="{ 'is-loading': isSubmitting }"
                    type="submit"
                    :disabled="isSubmitting"
                  >
                    Log in
                  </button>
                </div>
              </div>
            </form>

            <p class="is-size-7 has-text-grey mt-3">
              Don't have an account?
              <router-link :to="{ name: 'register' }">Create one</router-link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import AuthFormField from '@/components/auth/AuthFormField.vue'
import { useAuthStore } from '@/stores/auth.store'
import { loginSchema, type LoginForm } from '@/validation/schemas'

const router = useRouter()
const auth = useAuthStore()
const isSubmitting = ref(false)
const formError = ref('')

const { handleSubmit, resetForm, values } = useForm<LoginForm>({
  validationSchema: loginSchema,
  initialValues: { identity: '', password: '' },
})

watch(
  () => values.identity,
  () => {
    formError.value = ''
  },
)
watch(
  () => values.password,
  () => {
    formError.value = ''
  },
)

const onSubmit = handleSubmit(async (vals) => {
  formError.value = ''
  isSubmitting.value = true
  try {
    await auth.login(vals.identity, vals.password)
    resetForm()
    router.push({ name: 'products' })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (e: any) {
    formError.value = e?.message
  } finally {
    isSubmitting.value = false
  }
})
</script>
