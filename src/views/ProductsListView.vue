<template>
  <div>Products List Page</div>
  <section class="section">
    <h1 class="title">Products</h1>
    <div class="buttons">
      <button class="button is-success" @click="success('Saved successfully')">Success</button>
      <button class="button is-danger" @click="error('Something went wrong')">Error</button>
    </div>
    <router-view />
  </section>
</template>

<script setup lang="ts">
import { useNotifications } from '@/composables/useNotifications'
const { success, error } = useNotifications()
</script>
