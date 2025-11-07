<template>
  <div class="box">
    <p class="title is-5">User Information</p>

    <div class="media">
      <div class="media-left">
        <figure class="image is-96x96">
          <img class="is-rounded" :src="avatarSrc || '/avatar-default.png'" alt="User avatar" />
        </figure>
      </div>
      <div class="media-content">
        <p class="is-size-6">
          <strong>{{ user.name || '—' }}</strong>
        </p>
        <p class="is-size-7 has-text-grey">Email: {{ user.email }}</p>
        <p class="is-size-7 has-text-grey">Role: {{ user.role }}</p>
      </div>
      <div class="media-right">
        <div class="buttons is-right is-flex is-flex-direction-column">
          <button class="button is-primary is-light" type="button" @click="openEdit">
            Edit profile
          </button>
          <button class="button is-light" type="button" @click="openEmail">Change email</button>
        </div>
      </div>
    </div>

    <UiModal v-model:open="showEdit" title="Edit profile">
      <UserProfileForm
        ref="formRef"
        :key="formKey"
        :initialName="user.name || ''"
        :currentAvatarUrl="avatarSrc"
        @submit="(fd) => $emit('submitProfile', fd)"
        @cancel="closeEdit"
      />
    </UiModal>

    <UiModal v-model:open="showEmail" title="Change email">
      <ChangeEmailForm
        :initial="user.email"
        @submit="(email) => $emit('requestEmailChange', email)"
        @cancel="closeEmail"
      />
    </UiModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import UiModal from '@/components/ui/UiModal.vue'
import UserProfileForm from '@/components/user/UserProfileForm.vue'
import ChangeEmailForm from '@/components/user/ChangeEmailForm.vue'
import type { User } from '@/types/auth'
import { pbFileUrl, PB_COLLECTIONS } from '@/config/env'

export type UserInfoCardExposed = {
  closeEdit(): void
  closeEmail(): void
  applyPBErrors(err: unknown): void
}

const props = defineProps<{ user: User }>()
defineEmits<{
  (e: 'submitProfile', fd: FormData): void
  (e: 'requestEmailChange', email: string): void
}>()

const avatarSrc = computed(() =>
  props.user.avatar ? pbFileUrl(PB_COLLECTIONS.users, props.user.id, props.user.avatar) : ''
)

const showEdit = ref(false)
const showEmail = ref(false)
const formKey = ref(0)
const formRef = ref<InstanceType<typeof UserProfileForm> | null>(null)

function openEdit() { formKey.value++; showEdit.value = true }
function closeEdit() { showEdit.value = false }
function openEmail() { showEmail.value = true }
function closeEmail() { showEmail.value = false }

defineExpose<UserInfoCardExposed>({
  closeEdit,
  closeEmail,
  applyPBErrors(err: unknown) { formRef.value?.mapPocketBaseErrors?.(err) },
})
</script>
