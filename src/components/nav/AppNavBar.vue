<template>
  <nav class="navbar is-light is-spaced" role="navigation" aria-label="main navigation">
    <div class="navbar-brand">
      <router-link to="/products" class="navbar-item" aria-label="Go to Products">
        <span class="logo-emoji" aria-hidden="true">🧭</span>
        <span class="brand">Product Reviewer</span>
      </router-link>

      <a
        role="button"
        class="navbar-burger"
        :class="{ 'is-active': burgerOpen }"
        aria-label="menu"
        aria-expanded="false"
        @click="burgerOpen = !burgerOpen"
      >
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
      </a>
    </div>

    <div class="navbar-menu" :class="{ 'is-active': burgerOpen }">
      <div class="navbar-start">
        <router-link to="/products" class="navbar-item" active-class="is-active">
          <span class="icon-emoji" aria-hidden="true">🛍️</span>
          <span>Products</span>
        </router-link>
        <router-link
          v-if="isAdmin"
          to="/categories"
          class="navbar-item"
          active-class="is-active"
          aria-label="Manage categories"
        >
          <span class="icon-emoji" aria-hidden="true">🏷️</span>
          <span>Categories</span>
        </router-link>
      </div>
      <div class="navbar-end">
        <div class="navbar-item">
          <div class="buttons">
            <router-link v-if="isAuth" to="/me" class="button">
              <span class="icon-emoji" aria-hidden="true">👤</span>
              <span>Me</span>
            </router-link>
            <template v-if="!isAuth">
              <router-link to="/login" class="button is-light">
                <span class="icon-emoji" aria-hidden="true">🔑</span>
                <span>Log in</span>
              </router-link>
              <router-link to="/register" class="button is-primary">
                <span class="icon-emoji" aria-hidden="true">✨</span>
                <strong>Sign up</strong>
              </router-link>
            </template>
            <template v-else>
              <button class="button" type="button" @click="onLogout">
                <span class="icon-emoji" aria-hidden="true">🚪</span>
                <span>Log out</span>
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useAuthStore } from '@/stores/auth.store'
import { useRouter } from 'vue-router'

const router = useRouter()
const burgerOpen = ref(false)
const onResize = () => {
  if (window.innerWidth >= 1024) burgerOpen.value = false
}
onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => window.removeEventListener('resize', onResize))

const auth = useAuthStore()
onMounted(() => {
  void auth.initFromStorage()
})

const isAuth = computed(() => auth.isAuthenticated)
const isAdmin = computed(() => auth.isAdmin)

function onLogout() {
  auth.logout()
  burgerOpen.value = false
  router.push({ name: 'products' })
}
</script>

<style scoped>
.brand {
  font-weight: 700;
  letter-spacing: 0.2px;
}
.logo-emoji {
  margin-right: 0.5rem;
}
.icon-emoji {
  margin-right: 0.5rem;
}

.navbar-item.is-active {
  position: relative;
  color: var(--bulma-text-strong, #0a0a0a);
}
.navbar-item.is-active::after {
  content: '';
  position: absolute;
  left: 0.75rem;
  right: 0.75rem;
  bottom: 0.35rem;
  height: 2px;
  background: hsl(204, 86%, 53%);
  border-radius: 2px;
}

.navbar.is-spaced {
  padding-inline: 0.5rem;
}
@media (min-width: 1216px) {
  .navbar.is-spaced {
    padding-inline: 0;
  }
}
</style>
