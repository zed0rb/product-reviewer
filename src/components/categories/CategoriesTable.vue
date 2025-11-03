<template>
  <div class="box">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
      <p class="title is-6">Categories</p>
      <div class="buttons">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="!items.length" class="has-text-grey">No categories yet.</div>

    <table v-else class="table is-fullwidth is-striped is-hoverable">
      <thead>
        <tr>
          <th>Name</th>
          <th class="has-text-right">Products</th>
          <th v-if="canManage" class="has-text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in items" :key="c.id">
          <td>{{ c.name }}</td>
          <td class="has-text-right">{{ counts[c.id] ?? 0 }}</td>
          <td v-if="canManage" class="has-text-right">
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
  (e: 'edit', c: Category): void
  (e: 'delete', c: Category): void
}>()
</script>