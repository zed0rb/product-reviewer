import { computed, ref, watch } from 'vue'
import { DEFAULT_PER_PAGE, PAGE_WINDOW as DEFAULT_WINDOW } from '@/config/pagination'

export interface PaginationState { page: number; perPage: number; totalItems: number; pageWindow?: number }

export function usePagination(initial?: Partial<PaginationState>) {
  const page = ref(Math.max(1, initial?.page ?? 1))
  const perPage = ref(Math.max(1, initial?.perPage ?? DEFAULT_PER_PAGE))
  const totalItems = ref(Math.max(0, initial?.totalItems ?? 0))
  const pageWindow = ref(initial?.pageWindow ?? DEFAULT_WINDOW)

  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / perPage.value)))
  watch([totalItems, perPage], () => { if (page.value > totalPages.value) page.value = totalPages.value })

  const isFirst = computed(() => page.value <= 1)
  const isLast = computed(() => page.value >= totalPages.value)

  const pages = computed<(number|'…')[]>(() => {
    const tp = totalPages.value
    if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1)
    const win = Math.max(0, pageWindow.value)
    const start = Math.max(2, page.value - win)
    const end = Math.min(tp - 1, page.value + win)
    const out: (number|'…')[] = [1]
    if (start > 2) out.push('…')
    for (let p = start; p <= end; p++) out.push(p)
    if (end < tp - 1) out.push('…')
    out.push(tp)
    return out
  })

  const rangeStart = computed(() => totalItems.value === 0 ? 0 : (page.value - 1) * perPage.value + 1)
  const rangeEnd = computed(() => Math.min(page.value * perPage.value, totalItems.value))

  function setTotal(n: number) { totalItems.value = Math.max(0, n) }
  function setPage(n: number) { page.value = Math.min(Math.max(1, n), totalPages.value) }
  function setPerPage(n: number) {
    const val = Math.max(1, n)
    const firstIndex = rangeStart.value - 1
    perPage.value = val
    page.value = Math.floor(firstIndex / val) + 1
  }
  function next() { if (!isLast.value) setPage(page.value + 1) }
  function prev() { if (!isFirst.value) setPage(page.value - 1) }

  return { page, perPage, totalItems, pageWindow, totalPages, isFirst, isLast, pages, rangeStart, rangeEnd, setTotal, setPage, setPerPage, next, prev }
}
