<template>
  <div class="box">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
      <p class="title is-6">Sub-categories</p>
      <div class="buttons">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="!items.length" class="has-text-grey">No sub-categories yet.</div>

    <table v-else class="table is-fullwidth is-striped is-hoverable">
      <thead>
        <tr>
          <th>Name</th>
          <th>Category</th>
          <th class="has-text-right">Products</th>
          <th v-if="canManage" class="has-text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in items" :key="s.id">
          <td>{{ s.name }}</td>
          <td>{{ catNameById(s.category_id) }}</td>
          <td class="has-text-right">{{ counts[s.id] ?? 0 }}</td>
          <td v-if="canManage" class="has-text-right">
            <div class="buttons is-right">
              <button class="button is-small" type="button" @click="$emit('edit', s)">Edit</button>
              <button class="button is-danger is-light is-small" type="button" @click="$emit('delete', s)">Delete</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { Subcategory } from '@/types/categories'

defineProps<{
  items: Subcategory[]
  counts: Record<string, number>
  canManage?: boolean
  catNameById: (id: string) => string
}>()

defineEmits<{
  (e: 'edit', s: Subcategory): void
  (e: 'delete', s: Subcategory): void
}>()
</script>