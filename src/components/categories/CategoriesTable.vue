<template>
  <div class="box">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
      <p class="title is-6">Categories</p>
      <div class="buttons">
        <slot name="actions">
          <button
            v-if="canManage"
            class="button is-primary is-small"
            type="button"
            @click="$emit('create')"
          >+ New Category</button>
        </slot>
      </div>
    </div>

    <div v-if="!items.length" class="has-text-grey">No categories yet.</div>

    <table v-else class="table is-fullwidth is-striped is-hoverable categories-table">
      <thead>
        <tr>
          <th>Name</th>
          <th class="has-text-right">Products</th>
          <th v-if="canManage" class="has-text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in items" :key="c.id">
          <td><span class="break-any" :title="c.name">{{ c.name }}</span></td>
          <td class="has-text-right">{{ counts[c.id] ?? 0 }}</td>
          <td v-if="canManage" class="has-text-right nowrap">
            <div class="buttons is-right">
              <button class="button is-small" type="button" @click="$emit('edit', c)">Edit</button>
              <button class="button is-danger is-light is-small" type="button" @click="$emit('delete', c)">Delete</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { Category } from '@/types/categories'
defineProps<{
  items: Category[]
  counts: Record<string, number>
  canManage?: boolean
}>()
defineEmits<{
  (e: 'create'): void
  (e: 'edit', c: Category): void
  (e: 'delete', c: Category): void
}>()
</script>

<style scoped>
.categories-table { table-layout: fixed; }
.break-any { white-space: normal; overflow-wrap: anywhere; word-break: break-word; }
.nowrap { white-space: nowrap; }
</style>
