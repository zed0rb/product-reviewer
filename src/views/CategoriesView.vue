<template>
  <section class="section">
    <div class="container">
      <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
        <h1 class="title is-3 is-size-4-mobile">Categories</h1>
        <div class="buttons" v-if="auth.isAdmin"></div>
      </div>

      <AsyncBlock
        :loading="loading"
        :error="error || null"
        title="Failed to load categories"
        :onRetry="refreshAll"
      >
        <div class="columns is-multiline is-variable is-6">
          <div class="column is-12-mobile is-12-tablet is-6-desktop">
            <CategoriesSection
              :items="categories"
              :counts="catCounts"
              :can-manage="auth.isAdmin"
              :on-refresh="refreshAll"
            />
          </div>

          <div class="column is-12-mobile is-12-tablet is-6-desktop">
            <SubcategoriesSection
              :items="subcategories"
              :counts="subCounts"
              :can-manage="auth.isAdmin"
              :categories="categories"
              :on-refresh="refreshAll"
            />
          </div>
        </div>
      </AsyncBlock>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'

import AsyncBlock from '@/components/ui/AsyncBlock.vue'
import { useAuthStore } from '@/stores/auth.store'
import { useCategoriesStore } from '@/stores/categories.store'
import { useNotifications } from '@/composables/useNotifications'
import { useCategoryCounts } from '@/composables/useCategoryCounts'
import CategoriesSection from '@/components/categories/CategoriesSection.vue'
import SubcategoriesSection from '@/components/categories/SubcategoriesSection.vue'

const router = useRouter()
const auth = useAuthStore()
if (!auth.isAdmin) router.replace({ name: 'products' })

const cats = useCategoriesStore()
const { categories, subcategories, loading, error } = storeToRefs(cats)

const counts = useCategoryCounts()
const catCounts = counts.catCounts
const subCounts = counts.subCounts

const { error: notifyError } = useNotifications()

async function fetchAll(force = false) {
  try {
    await cats.fetchAll(force)
  } catch (e) {
    notifyError((e as Error).message || 'Failed to load categories')
  }
}

async function refreshAll() {
  await fetchAll(true)
  await counts.load(categories.value, subcategories.value)
}

onMounted(refreshAll)
</script>

<style scoped>
@media (max-width: 480px) {
  .mb-4 { margin-bottom: 1rem !important; }
}
</style>
