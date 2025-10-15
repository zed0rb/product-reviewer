<template>
  <div>
    <AppNavbar />
    <NotificationsList />
    <main class="section">
      <div class="container">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import AppNavbar from '@/components/nav/AppNavBar.vue'
import NotificationsList from '@/components/ui/NotificationList.vue'
</script>

<style scoped></style>
