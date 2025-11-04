<template>
  <div class="box">
    <p class="title is-5">Reviews</p>

    <AsyncBlock
      :loading="loading"
      :error="err || null"
      title="Failed to load reviews"
      :onRetry="fetch"
    >
      <template #default>
        <ReviewsList
          :items="items"
          :is-admin="isAdmin"
          :deleting-id="deletingId"
          @delete="openConfirm"
        />

        <UiPagination
          v-if="total > 0"
          class="mt-3"
          v-model:page="page"
          v-model:perPage="perPage"
          :total-items="total"
          @update:page="onPageChange"
          @update:perPage="onPerPageChange"
        />
      </template>
    </AsyncBlock>

    <div class="modal" :class="{ 'is-active': showConfirm }" aria-modal="true" role="dialog">
      <div class="modal-background" @click="closeConfirm" />
      <div class="modal-card" role="document">
        <header class="modal-card-head">
          <p class="modal-card-title">Delete review</p>
          <button class="delete" aria-label="close" @click="closeConfirm"></button>
        </header>
        <section class="modal-card-body">
          <ReviewDeleteConfirm
            :name="confirmLabel"
            @confirm="onConfirmDelete"
            @cancel="closeConfirm"
          />
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import ReviewDeleteConfirm from '@/components/ui/DeleteConfirm.vue'
import { useNotifications } from '@/composables/useNotifications'
import { useAuthStore } from '@/stores/auth.store'
import { listReviews, deleteReview } from '@/services/reviews.service'
import { DEFAULT_PER_PAGE } from '@/config/pagination'
import ReviewsList from './ReviewsList.vue'
import type { Review } from '@/types/reviews'

const props = defineProps<{ productId: string }>()
const { success, error: notifyError } = useNotifications()

const isAdmin = computed(() => useAuthStore().isAdmin)

const items = ref<Review[]>([])
const total = ref(0)
const page = ref(1)
const perPage = ref(DEFAULT_PER_PAGE)
const loading = ref(false)
const err = ref<string | null>(null)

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

onMounted(fetch)
watch(() => props.productId, async () => { page.value = 1; await fetch() })

function onPageChange(v: number) { page.value = v; void fetch() }
function onPerPageChange(v: number) { perPage.value = v; page.value = 1; void fetch() }

defineExpose({ reload: fetch })

const deletingId = ref<string | null>(null)
const showConfirm = ref(false)
const pendingDeleteId = ref<string | null>(null)
const confirmLabel = ref<string>('')

function openConfirm(p: { id: string; userName: string; reviewText: string }) {
  pendingDeleteId.value = p.id
  const snippet = (p.reviewText || '').trim().slice(0, 48)
  confirmLabel.value = snippet
    ? `${p.userName} — “${snippet}${p.reviewText.length > 48 ? '…' : ''}”`
    : p.userName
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
</script>
