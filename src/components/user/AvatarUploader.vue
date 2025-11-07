<template>
  <div class="is-flex is-align-items-center">
    <figure class="image is-96x96 mr-3">
      <img class="is-rounded" :src="previewUrl || currentUrl || defaultUrl" :alt="alt" />
    </figure>
    <div class="buttons">
      <label class="button is-small">
        <input ref="fileEl" type="file" accept="image/*" class="is-hidden" @change="onPick" />
        Change image
      </label>
      <button class="button is-small is-light" type="button" @click="onClear" :disabled="!hasImage">
        Remove
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'

const props = withDefaults(
  defineProps<{
    currentUrl?: string
    alt?: string
  }>(),
  { currentUrl: '', alt: 'User avatar' },
)

const emit = defineEmits<{
  (e: 'change', fileList?: FileList): void
  (e: 'clear'): void
}>()

const fileEl = ref<HTMLInputElement | null>(null)
const previewUrl = ref<string | null>(null)
const defaultUrl = '/avatar-default.png'
const hasImage = computed(() => !!props.currentUrl)

function onPick(evt: Event) {
  const fl = (evt.target as HTMLInputElement).files ?? undefined
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = fl?.item(0) ? URL.createObjectURL(fl.item(0)!) : null
  emit('change', fl)
}

function onClear() {
  if (fileEl.value) fileEl.value.value = ''
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = null
  }
  emit('clear')
}

onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>
