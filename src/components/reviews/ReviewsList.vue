<template>
  <div class="box">
    <p class="title is-5">Reviews</p>

    <div v-if="loading" class="has-text-centered">Loading…</div>
    <div v-else-if="!items.length" class="has-text-grey">No reviews yet.</div>

    <div v-else class="mt-3">
      <article v-for="r in items" :key="r.id" class="media">
        <div class="media-content">
          <div class="content">
            <p class="is-flex is-align-items-center is-justify-content-space-between">
              <span>
                <strong>{{ r.user_id }}</strong>
              </span>
              <span class="is-flex is-align-items-center">
                <RatingStars :value="Number(r.evualation)" />
                <span class="is-size-7 has-text-grey ml-1">{{ Number(r.evualation) }}/5</span>
              </span>
            </p>
            <p>{{ r.review }}</p>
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
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import type { Review } from '@/types/reviews'
import { listReviews } from '@/services/reviews.service'
import { DEFAULT_PER_PAGE } from '@/config/pagination'
import RatingStars from '@/components/ui/RatingStars.vue'

const props = defineProps<{ productId: string }>()

const items = ref<Review[]>([])
const total = ref(0)
const page = ref(1)
const perPage = ref(DEFAULT_PER_PAGE)
const loading = ref(false)

async function fetch() {
  loading.value = true
  try {
    const res = await listReviews(props.productId, page.value, perPage.value)
    items.value = res.items
    total.value = res.totalItems
    page.value = res.page
    perPage.value = res.perPage
  } finally {
    loading.value = false
  }
}

watch([page, perPage, () => props.productId], fetch, { immediate: true })
</script>
