<template>
  <div v-if="isUser" class="is-flex is-justify-content-space-between is-align-items-center mb-2">
    <p class="title is-6 m-0">Your review</p>
    <div class="buttons is-right">
      <button
        v-if="!my"
        class="button is-primary is-small"
        type="button"
        @click="openCreate"
      >
        Write a review
      </button>

      <template v-else>
        <button class="button is-light is-small" type="button" @click="openEdit">
          Update review
        </button>
        <button class="button is-danger is-light is-small" type="button" @click="openDelete">
          Delete
        </button>
      </template>
    </div>
  </div>

  <UiModal
    v-model:open="showForm"
    :title="formMode === 'create' ? 'Write a review' : 'Update review'"
  >
    <ReviewForm
      :key="formKey"
      :mode="formMode"
      :initial="formMode === 'update' && my ? { evualation: Number(my.evualation), review: my.review } : {}"
      @submit="submitForm"
      @cancel="closeForm"
    />
  </UiModal>

  <UiModal v-model:open="showDelete" title="Delete review">
    <ConfirmDelete :name="snippet" @confirm="confirmDelete" @cancel="closeDelete" />
  </UiModal>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import UiModal from '@/components/ui/UiModal.vue'
import ConfirmDelete from '@/components/ui/DeleteConfirm.vue'
import ReviewForm from '@/components/reviews/ReviewForm.vue'
import type { Review } from '@/types/reviews'
import { createReview, updateReview, deleteReview, getMyReview } from '@/services/reviews.service'
import { useNotifications } from '@/composables/useNotifications'
import { useAuthStore } from '@/stores/auth.store'

const props = defineProps<{ productId: string }>()
const emit = defineEmits<{ (e: 'changed'): void }>()

const { success, error: notifyError } = useNotifications()
const auth = useAuthStore()

const isUser = computed(() => auth.isAuthenticated && auth.user?.role === 'user')
const userId = computed(() => auth.user?.id || '')

const my = ref<Review | null>(null)

async function loadMine() {
  if (!isUser.value || !userId.value) { my.value = null; return }
  try {
    my.value = (await getMyReview(props.productId, userId.value)) ?? null
  } catch {
    my.value = null
  }
}
onMounted(loadMine)
watch(() => isUser.value, loadMine)

const showForm = ref(false)
const formMode = ref<'create' | 'update'>('create')
const formKey = ref(0)

function bumpFormKey() { formKey.value++ }

function openCreate() {
  formMode.value = 'create'
  bumpFormKey()
  showForm.value = true
}
function openEdit() {
  formMode.value = 'update'
  bumpFormKey()
  showForm.value = true
}
function closeForm() {
  showForm.value = false
  bumpFormKey()
}
watch(showForm, (open, wasOpen) => {
  if (!open && wasOpen) bumpFormKey()
})

watch(() => props.productId, async () => {
  showForm.value = false
  showDelete.value = false
  bumpFormKey()
  await loadMine()
})

async function submitForm(v: { evualation: number; review: string }) {
  try {
    if (formMode.value === 'create') {
      await createReview({ product_id: props.productId, user_id: userId.value, evualation: v.evualation, review: v.review })
      success('Review submitted.')
    } else if (my.value) {
      await updateReview(my.value.id, { evualation: v.evualation, review: v.review })
      success('Review updated.')
    }
    closeForm()
    await loadMine()
    emit('changed')
  } catch (e) {
    notifyError((e as Error).message || 'Failed to save review.')
  }
}

const showDelete = ref(false)
function openDelete() { showDelete.value = true }
function closeDelete() { showDelete.value = false }

const snippet = computed(() => {
  const t = (my.value?.review || '').trim()
  return t.length > 48 ? `${t.slice(0, 48)}…` : t || 'this review'
})

async function confirmDelete() {
  if (!my.value) return
  try {
    await deleteReview(my.value.id)
    success('Review deleted.')
    closeDelete()
    my.value = null
    emit('changed')
  } catch (e) {
    notifyError((e as Error).message || 'Failed to delete review.')
  }
}
</script>
