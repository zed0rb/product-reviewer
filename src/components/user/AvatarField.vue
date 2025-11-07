<template>
  <div class="field">
    <label class="label is-size-7 has-text-weight-normal">User image</label>

    <div class="is-flex is-align-items-center">
      <figure class="image is-96x96 mr-3">
        <img class="is-rounded" :src="imgSrc" :alt="alt" />
      </figure>

      <div class="buttons">
        <FileField
          label=""
          :accept="accept"
          :fileName="pickedName"
          cta="Change image…"
          fallback="No file chosen"
          @change="onPick"
        />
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

    <slot name="error" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'
import FileField from '@/components/forms/FileField.vue'

const props = withDefaults(defineProps<{
  currentUrl?: string
  alt?: string
  accept?: string
}>(), {
  currentUrl: '',
  alt: 'User avatar',
  accept: 'image/*',
})

const emit = defineEmits<{
  (e: 'change', files?: FileList): void
  (e: 'clear'): void
}>()

const previewUrl = ref<string | null>(null)
const imgSrc = computed(() => previewUrl.value || props.currentUrl || '/avatar-default.png')
const canClear = computed(() => !!props.currentUrl || !!previewUrl.value)
const pickedName = computed(() => (previewUrl.value ? 'Selected image' : ''))

function onPick(files?: FileList) {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = files?.item(0) ? URL.createObjectURL(files.item(0)!) : null
  emit('change', files)
}
function onClear() {
  if (previewUrl.value) { URL.revokeObjectURL(previewUrl.value); previewUrl.value = null }
  emit('clear')
}
onBeforeUnmount(() => { if (previewUrl.value) URL.revokeObjectURL(previewUrl.value) })
</script>
