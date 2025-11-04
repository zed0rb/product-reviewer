<template>
  <div class="box">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
      <p class="title is-6">Sub-categories</p>
      <div class="buttons">
        <slot name="actions">
          <button
            v-if="canManage"
            class="button is-small"
            type="button"
            @click="$emit('create')"
          >+ New Sub-category</button>
        </slot>
      </div>
    </div>

    <div v-if="!items.length" class="has-text-grey">No sub-categories yet.</div>

    <table v-else class="table is-fullwidth is-striped is-hoverable subcategories-table">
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
          <td><span class="break-any" :title="s.name">{{ s.name }}</span></td>
          <td><span class="break-any" :title="catNameById(s.category_id)">{{ catNameById(s.category_id) }}</span></td>
          <td class="has-text-right">{{ counts[s.id] ?? 0 }}</td>
          <td v-if="canManage" class="has-text-right nowrap">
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
  (e: 'create'): void
  (e: 'edit', s: Subcategory): void
  (e: 'delete', s: Subcategory): void
}>()
</script>

<style scoped>
.subcategories-table { table-layout: fixed; }
.break-any { white-space: normal; overflow-wrap: anywhere; word-break: break-word; }
.nowrap { white-space: nowrap; }
</style>
