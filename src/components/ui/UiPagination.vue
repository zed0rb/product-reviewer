<template>
  <nav class="pagination is-centered" role="navigation" aria-label="pagination" v-if="totalPages > 1 || totalItems > perPage">
    <button class="pagination-previous" :disabled="page <= 1" type="button" @click="$emit('update:page', Math.max(1, page - 1))">Previous</button>
    <button class="pagination-next" :disabled="page >= totalPages" type="button" @click="$emit('update:page', Math.min(totalPages, page + 1))">Next page</button>

    <ul class="pagination-list">
      <li v-for="(p, i) in pagesList" :key="i">
        <span v-if="p === '…'" class="pagination-ellipsis">&hellip;</span>
        <button v-else class="pagination-link" :class="{ 'is-current': p === page }" type="button" :aria-current="p === page ? 'page' : undefined" @click="$emit('update:page', p as number)">{{ p }}</button>
      </li>
    </ul>

    <div class="field has-addons ml-4">
      <div class="control">
        <div class="select is-small">
          <select :value="perPage" @change="onPerPage" aria-label="Items per page">
            <option v-for="opt in opts" :key="opt" :value="opt">{{ opt }}/page</option>
          </select>
        </div>
      </div>
      <div class="control">
        <span class="button is-static is-small">{{ rangeStart }}–{{ rangeEnd }} / {{ totalItems }}</span>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { PAGE_WINDOW, PER_PAGE_OPTIONS } from '@/config/pagination'

const props = withDefaults(defineProps<{
  page: number
  perPage: number
  totalItems: number
  pageWindow?: number
  perPageOptions?: number[]
}>(), {
  pageWindow: PAGE_WINDOW,
  perPageOptions: () => PER_PAGE_OPTIONS,
})

const emit = defineEmits<{ (e: 'update:page', v: number): void; (e: 'update:perPage', v: number): void }>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.totalItems / Math.max(1, props.perPage))))
const pagesList = computed<(number|'…')[]>(() => {
  const tp = totalPages.value
  if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1)
  const win = Math.max(0, props.pageWindow)
  const start = Math.max(2, props.page - win)
  const end = Math.min(tp - 1, props.page + win)
  const out: (number|'…')[] = [1]
  if (start > 2) out.push('…')
  for (let p = start; p <= end; p++) out.push(p)
  if (end < tp - 1) out.push('…')
  out.push(tp)
  return out
})
const rangeStart = computed(() => props.totalItems === 0 ? 0 : (props.page - 1) * props.perPage + 1)
const rangeEnd = computed(() => Math.min(props.page * props.perPage, props.totalItems))
const opts = computed(() => props.perPageOptions?.length ? props.perPageOptions : [props.perPage])

function onPerPage(e: Event) {
  const val = Math.max(1, Number((e.target as HTMLSelectElement).value))
  emit('update:perPage', val)
}
</script>
