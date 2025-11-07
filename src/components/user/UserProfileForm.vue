<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">User image</label>
      <div class="is-flex is-align-items-center">
        <figure class="image is-96x96 mr-3">
          <img
            class="is-rounded"
            :src="preview || currentAvatarUrl || '/avatar-default.png'"
            alt="User avatar"
          />
        </figure>
        <div class="buttons">
          <label class="button is-small">
            <input class="is-hidden" type="file" accept="image/*" @change="onPick" />
            Change image…
          </label>
          <button
            class="button is-small is-light"
            type="button"
            @click="onClear"
            :disabled="!canClear"
          >
            Remove
          </button>
        </div>
      </div>
      <p class="help is-danger" v-if="errors.avatar">{{ errors.avatar }}</p>
    </div>

    <div class="field">
      <label class="label is-size-7 has-text-weight-normal">Name</label>
      <input v-model.trim="name" class="input" type="text" placeholder="Your name" />
      <p class="help is-danger" v-if="errors.name">{{ errors.name }}</p>
    </div>

    <div class="is-flex is-justify-content-flex-end mt-3">
      <button class="button is-light mr-2" type="button" @click="$emit('cancel')">Cancel</button>
      <button class="button is-primary" type="submit">Save</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import { usePBErrorMapping } from '@/composables/usePBErrorMapping'

const props = withDefaults(
  defineProps<{
    initialName: string
    currentAvatarUrl?: string
    maxImageMB?: number
  }>(),
  { currentAvatarUrl: '', maxImageMB: 5 },
)

const emit = defineEmits<{ (e: 'submit', fd: FormData): void; (e: 'cancel'): void }>()

const name = ref(props.initialName)
const errors = reactive<{ name?: string; avatar?: string }>({})

function setFieldError(field: string, msg: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (field in errors) (errors as any)[field] = msg
}

const mapPocketBaseErrors = usePBErrorMapping(setFieldError, { kind: 'user' })
defineExpose({ mapPocketBaseErrors })

let picked: File | null | undefined = undefined
const preview = ref<string | null>(null)
const canClear = computed(() => !!props.currentAvatarUrl || !!preview.value)

function onPick(e: Event) {
  errors.avatar = undefined
  const file = (e.target as HTMLInputElement).files?.item(0)
  if (!file) {
    picked = undefined
    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = null
    return
  }
  if (!file.type.startsWith('image/')) {
    errors.avatar = 'Image must be a valid image file.'
    return
  }
  const maxBytes = (props.maxImageMB ?? 5) * 1024 * 1024
  if (file.size > maxBytes) {
    errors.avatar = `Image must be ≤ ${props.maxImageMB}MB.`
    return
  }
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = URL.createObjectURL(file)
  picked = file
}
function onClear() {
  errors.avatar = undefined
  if (preview.value) {
    URL.revokeObjectURL(preview.value)
    preview.value = null
  }
  picked = null
}

function onSubmit() {
  errors.name = undefined
  if (!name.value) {
    errors.name = 'Name is required.'
    return
  }
  const fd = new FormData()
  fd.set('name', name.value.trim())
  if (picked === null) fd.set('avatar', '')
  else if (picked instanceof File) fd.set('avatar', picked, picked.name)
  emit('submit', fd)
}

onBeforeUnmount(() => {
  if (preview.value) URL.revokeObjectURL(preview.value)
})
</script>
