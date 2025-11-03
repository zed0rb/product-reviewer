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
        <div v-if="!items.length" class="has-text-grey">No reviews yet.</div>

        <div v-else class="mt-3">
          <article v-for="r in items" :key="r.id" class="media">
            <div class="media-content">
              <div class="content">
                <p class="is-flex is-align-items-center is-justify-content-space-between">
                  <span><strong>{{ r.expand?.user_id?.name || 'User' }}</strong></span>
                  <span class="is-flex is-align-items-center">
                    <RatingStars :value="Number(r.evualation)" />
                    <span class="is-size-7 has-text-grey ml-1">{{ Number(r.evualation) }}/5</span>
                  </span>
                </p>

                <p
                  :id="`review-text-${r.id}`"
                  class="content review-text is-size-6"
                  :class="{ 'is-clamped': !isExpanded(r.id) }"
                >
                  {{ r.review }}
                </p>

                <div v-if="isLong(r.review)" class="mt-1">
                  <button
                    class="button is-text is-small p-0"
                    type="button"
                    :aria-controls="`review-text-${r.id}`"
                    :aria-expanded="isExpanded(r.id) ? 'true' : 'false'"
                    @click="toggleExpand(r.id)"
                  >
                    {{ isExpanded(r.id) ? 'Show less' : 'Show more' }}
                  </button>
                </div>

                <div v-if="isAdmin" class="mt-2">
                  <button
                    class="button is-small is-light is-danger"
                    type="button"
                    :disabled="deletingId === r.id"
                    @click="openConfirm(r.id, r.expand?.user_id?.name || 'review', r.review)"
                  >
                    <span v-if="deletingId === r.id">…</span>
                    <span v-else>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </article>

          <UiPagination
            class="mt-3"
            v-model:page="page"
            v-model:perPage="perPage"
            :total-items="total"
          />
        </div>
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
          <ProductDeleteConfirm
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

const expanded = ref<Record<string, boolean>>({})
const CLAMP_CHARS = 240

function isExpanded(id: string) {
  return !!expanded.value[id]
}
function toggleExpand(id: string) {
  expanded.value[id] = !expanded.value[id]
}
function isLong(text?: string) {
  return (text?.length ?? 0) > CLAMP_CHARS
}
</script>

<style scoped>
.review-text {
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.review-text.is-clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  line-clamp: 4;
  -webkit-line-clamp: 4;
  overflow: hidden;
}

@supports (line-clamp: 3) {
  .review-text.is-clamped {
    display: block;
    -webkit-box-orient: initial;
    line-clamp: initial;
    -webkit-line-clamp: initial;
    overflow: clip;
  }
}
</style>
