<template>
  <div class="field">
    <label class="label is-size-7 has-text-weight-normal"> {{ label }}<slot name="hint" /> </label>
    <div class="file has-name is-fullwidth">
      <label class="file-label">
        <input class="file-input" type="file" :accept="accept" @change="onChange" />
        <span class="file-cta">
          <span class="file-icon">📁</span>
          <span class="file-label">{{ cta }}</span>
        </span>
        <span class="file-name">{{ fileName || fallback }}</span>
      </label>
    </div>
    <p class="help is-danger"><slot name="error" /></p>
    <p v-if="footnote" class="help">
      <code>{{ footnote }}</code>
    </p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    accept?: string
    fileName?: string
    cta?: string
    fallback?: string
    footnote?: string
  }>(),
  {
    accept: '*/*',
    cta: 'Choose file…',
    fallback: 'No file selected',
    footnote: '',
  },
)

const emit = defineEmits<{ (e: 'change', files: FileList | undefined): void }>()

function onChange(e: Event) {
  emit('change', (e.target as HTMLInputElement).files ?? undefined)
}
</script>
