<template>
  <div class="field">
    <label class="label is-size-7 has-text-weight-normal">{{ label }}</label>

    <div v-if="keptNames.length" class="tags mb-2">
      <span v-for="(n, i) in keptNames" :key="`k-${i}`" class="tag is-light is-medium">
        <span class="mr-1">{{ n }}</span>
        <button class="delete" type="button" aria-label="Remove kept" @click="$emit('removeKept', i)" />
      </span>
    </div>

    <div v-if="newFiles.length" class="tags mb-2">
      <span v-for="(f, i) in newFiles" :key="`n-${i}`" class="tag is-info is-light is-medium">
        <span class="mr-1">{{ f.name }}</span>
        <button class="delete" type="button" aria-label="Remove new" @click="$emit('removeNew', i)" />
      </span>
    </div>

    <div class="file has-name is-fullwidth">
      <label class="file-label">
        <input class="file-input" type="file" :accept="accept" multiple @change="onAdd" />
        <span class="file-cta">
          <span class="file-icon">{{ icon }}</span>
          <span class="file-label">{{ cta }}</span>
        </span>
        <span class="file-name">
          {{ newFiles.length ? `${newFiles.length} selected` : fallback }}
        </span>
      </label>
    </div>

    <p class="help is-danger"><slot name="error" /></p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  accept: string
  keptNames: string[]
  newFiles: File[]
  cta?: string
  fallback?: string
  icon?: string
}>()

const emit = defineEmits<{
  (e: 'add', files: FileList | undefined): void
  (e: 'removeKept', idx: number): void
  (e: 'removeNew', idx: number): void
}>()

function onAdd(e: Event) {
  emit('add', (e.target as HTMLInputElement).files ?? undefined)
  ;(e.target as HTMLInputElement).value = ''
}
</script>