<template>
  <div class="box">
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-2">
      <p class="title is-6">{{ title }}</p>
      <div class="buttons">
        <slot name="actions">
          <button
            v-if="canManage"
            class="button is-primary is-small"
            type="button"
            @click="$emit('create')"
          >
            {{ createLabel }}
          </button>
        </slot>
      </div>
    </div>

    <div v-if="!items?.length" class="has-text-grey">{{ emptyText }}</div>

    <table v-else class="table is-fullwidth is-striped is-hoverable">
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key" :class="headClass(col)">{{ col.label }}</th>
          <th v-if="canManage" class="has-text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in items" :key="resolveKey(row)">
          <td
            v-for="col in columns"
            :key="col.key"
            :class="cellClass(col)"
          >
            <slot :name="`cell-${col.key}`" :row="row" :value="cellValue(row, col.key)">
              <span class="break-any" :title="stringify(cellValue(row, col.key))">
                {{ stringify(cellValue(row, col.key)) }}
              </span>
            </slot>
          </td>

          <td v-if="canManage" class="has-text-right nowrap">
            <div class="buttons is-right">
              <button class="button is-small" type="button" @click="$emit('edit', row)">Edit</button>
              <button class="button is-danger is-light is-small" type="button" @click="$emit('delete', row)">Delete</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
type Align = 'left' | 'right' | 'center'

export type CrudColumn = {
  key: string
  label: string
  align?: Align
}

type Props = {
  title: string
  items: Readonly<unknown[]>
  columns: ReadonlyArray<CrudColumn>
  canManage?: boolean
  emptyText?: string
  createLabel?: string
  getKey?: (row: unknown) => string
}

const props = withDefaults(defineProps<Props>(), {
  canManage: false,
  emptyText: 'Nothing here yet.',
  createLabel: '+ New',
})

defineEmits<{
  (e: 'create'): void
  (e: 'edit', row: unknown): void
  (e: 'delete', row: unknown): void
}>()

function headClass(col: CrudColumn) {
  return {
    'has-text-right': col.align === 'right',
    'has-text-centered': col.align === 'center',
  }
}
function cellClass(col: CrudColumn) {
  return {
    'has-text-right': col.align === 'right',
    'has-text-centered': col.align === 'center',
  }
}

function cellValue(row: unknown, key: string): unknown {
  if (!row || typeof row !== 'object') return undefined
  const rec = row as Record<string, unknown>
  return rec[key]
}

function stringify(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v)
  try { return JSON.stringify(v) } catch { return String(v) }
}

function defaultKey(row: unknown): string {
  if (row && typeof row === 'object') {
    const rec = row as Record<string, unknown>
    const id = rec.id
    if (typeof id === 'string' || typeof id === 'number') return String(id)
  }
  try { return JSON.stringify(row) } catch { return String(row) }
}

function resolveKey(row: unknown): string {
  return props.getKey ? props.getKey(row) : defaultKey(row)
}
</script>

<style scoped>
.break-any { white-space: normal; overflow-wrap: anywhere; word-break: break-word; }
.nowrap { white-space: nowrap; }
</style>