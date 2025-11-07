<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Current password</label>
      <input
        v-model="current"
        class="input"
        type="password"
        autocomplete="current-password"
        @input="clearFieldError('oldPassword')"
      />
      <p class="help is-danger" v-if="oldPwError">{{ oldPwError }}</p>
      <p class="help is-danger" v-else-if="submitAttempted && !current">
        Current password is required.
      </p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">New password</label>
      <input
        v-model="pw"
        class="input"
        type="password"
        autocomplete="new-password"
        @input="clearFieldError('password')"
      />
      <p class="help is-danger" v-if="submitAttempted && !validPw">
        Password must be at least 8 characters.
      </p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Confirm new password</label>
      <input
        v-model="pw2"
        class="input"
        type="password"
        autocomplete="new-password"
        @input="clearFieldError('passwordConfirm')"
      />
      <p class="help is-danger" v-if="submitAttempted && pw !== pw2">
        Passwords must match.
      </p>
    </div>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-primary" type="submit" :class="{ 'is-loading': busy }">
        Change Password
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

type FieldKey = 'oldPassword' | 'password' | 'passwordConfirm'

const emit = defineEmits<{
  (e: 'submit', v: { oldPassword: string; password: string; passwordConfirm: string }): void
}>()

const current = ref('')
const pw = ref('')
const pw2 = ref('')
const busy = ref(false)
const submitAttempted = ref(false)

const oldPwError = ref('')

const validPw = computed(() => pw.value.length >= 8 && pw.value.length <= 71)

function clearFieldError(field: FieldKey) {
  if (field === 'oldPassword') oldPwError.value = ''
}

function setFieldError(field: FieldKey, msg: string) {
  if (field === 'oldPassword') oldPwError.value = msg
}
defineExpose({ setFieldError })

async function onSubmit() {
  submitAttempted.value = true
  oldPwError.value = ''
  if (!current.value || !validPw.value || pw.value !== pw2.value) return
  busy.value = true
  try {
    emit('submit', {
      oldPassword: current.value,
      password: pw.value,
      passwordConfirm: pw2.value,
    })
  } finally {
    busy.value = false
  }
}
</script>
