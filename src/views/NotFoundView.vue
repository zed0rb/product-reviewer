<template>
  <section class="hero is-fullheight-with-navbar is-light">
    <div class="hero-body">
      <div class="container">
        <div class="columns is-vcentered is-variable is-8">
          <div class="column is-6">
            <h1 class="title is-1 has-text-weight-bold">404 — Page not found</h1>
            <p class="subtitle is-5">
              The page you’re looking for doesn’t exist or may have been moved.
            </p>

            <div class="buttons mt-5">
              <button class="button is-light" @click="goHome">
                <span class="icon">🏠</span>
                <span>Go to Home</span>
              </button>
            </div>

            <p class="help mt-4">
              If you believe this is an error, please check the URL or navigate using the menu.
            </p>
          </div>

          <div class="column is-6 has-text-centered">
            <p class="has-text-grey mt-3">Nothing to see here…</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
const goHome = () => router.push({ path: '/' })
</script>

<style scoped>
.illustration {
  max-width: 420px;
  width: 100%;
  opacity: 0.95;
  filter: drop-shadow(0 4px 18px rgba(10, 10, 10, 0.06));
}
</style>
