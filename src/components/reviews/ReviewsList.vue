<template>
  <div>
    <div v-if="!items.length" class="has-text-grey">No reviews yet.</div>
    <div v-else class="mt-3">
      <ReviewItem
        v-for="r in items"
        :key="r.id"
        :review="r"
        :is-admin="isAdmin"
        :deleting-id="deletingId"
        @delete="(p) => $emit('delete', p)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Review } from '@/types/reviews'
import ReviewItem from './ReviewItem.vue'

defineProps<{
  items: Review[]
  isAdmin: boolean
  deletingId: string | null
}>()

const { success, error: notifyError } = useNotifications()
const auth = useAuthStore()
const isAdmin = computed(() => auth.isAdmin)

const items = ref<Review[]>([])
const total = ref(0)
const page = ref(1)
const perPage = ref(DEFAULT_PER_PAGE)
const loading = ref(false)
const err = ref<string | null>(null)

const deletingId = ref<string | null>(null)

const showConfirm = ref(false)
const pendingDeleteId = ref<string | null>(null)
const confirmLabel = ref<string>('')

defineExpose({ reload: fetch })

function openConfirm(id: string, userName: string, review: string) {
  pendingDeleteId.value = id
  const snippet = (review || '').trim().slice(0, 48)
  confirmLabel.value = snippet
    ? `${userName} — “${snippet}${review.length > 48 ? '…' : ''}”`
    : userName
  showConfirm.value = true
}
function closeConfirm() {
  showConfirm.value = false
  pendingDeleteId.value = null
  confirmLabel.value = ''
}

async function onConfirmDelete() {
  if (!pendingDeleteId.value) return
  deletingId.value = pendingDeleteId.value
  try {
    await deleteReview(pendingDeleteId.value)
    success('Review deleted.')
    await fetch()
  } catch (e) {
    notifyError((e as Error).message || 'Failed to delete review.')
  } finally {
    deletingId.value = null
    closeConfirm()
  }
}

async function fetch() {
  loading.value = true
  err.value = null
  try {
    const res = await listReviews(props.productId, page.value, perPage.value)
    items.value = res.items
    total.value = res.totalItems
    page.value = res.page
    perPage.value = res.perPage
  } catch (e) {
    err.value = (e as Error).message || 'Failed to load reviews'
    items.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

watch([page, perPage, () => props.productId], fetch, { immediate: true })
</script>
