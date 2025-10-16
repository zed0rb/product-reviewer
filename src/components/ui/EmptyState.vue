<template>
  <div class="box has-text-centered">
    <p class="title is-6 mb-1">{{ title }}</p>
    <p class="has-text-grey" v-if="description">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
import type { EmptyState } from '@/types/emptyState'
defineProps<EmptyState>()
</script>