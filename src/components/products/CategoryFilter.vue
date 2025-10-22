<template>
  <div class="columns is-multiline is-vcentered">
    <div class="column is-12-mobile is-6-tablet is-4-desktop">
      <div class="field is-horizontal">
        <div class="field-label is-normal">
          <label class="label is-size-7 has-text-weight-normal">Category</label>
        </div>
        <div class="field-body">
          <div class="field">
            <div class="control">
              <div class="select is-fullwidth">
                <select :value="categoryId" @change="onCategory">
                  <option value="">All categories</option>
                  <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="column is-12-mobile is-6-tablet is-4-desktop">
      <div class="field is-horizontal">
        <div class="field-label is-normal">
          <label class="label is-size-7 has-text-weight-normal">Sub-category</label>
        </div>
        <div class="field-body">
          <div class="field">
            <div class="control">
              <div class="select is-fullwidth">
                <select
                  :value="subcategoryId"
                  @change="onSubcategory"
                  :disabled="!categoryId || !subcats.length"
                >
                  <option value="">All sub-categories</option>
                  <option v-for="s in subcats" :key="s.id" :value="s.id">{{ s.name }}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Category, Subcategory } from '@/types/categories'

defineProps<{
  categories: Category[]
  subcats: Subcategory[]
  categoryId: string
  subcategoryId: string
}>()

const emit = defineEmits<{
  (e: 'update:categoryId', v: string): void
  (e: 'update:subcategoryId', v: string): void
}>()

function onCategory(e: Event) {
  const id = (e.target as HTMLSelectElement).value
  emit('update:categoryId', id)
  emit('update:subcategoryId', '')
}
function onSubcategory(e: Event) {
  emit('update:subcategoryId', (e.target as HTMLSelectElement).value)
}
</script>
