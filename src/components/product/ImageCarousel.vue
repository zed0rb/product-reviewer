<template>
  <div v-if="slides.length" class="box product-carousel" @mouseenter="pause" @mouseleave="resume">
    <div class="carousel-viewport">
      <figure class="image is-3by2">
        <img
          :src="slides[current]"
          :alt="alt"
          @load="onLoaded"
          @keydown.left.prevent="prev"
          @keydown.right.prevent="next"
          tabindex="0"
          role="img"
          :aria-label="`Slide ${current+1} of ${slides.length}`"
        />
      </figure>

      <template v-if="slides.length > 1">
        <button class="button is-light nav prev" type="button" aria-label="Previous image" @click="prev">‹</button>
        <button class="button is-light nav next" type="button" aria-label="Next image" @click="next">›</button>
      </template>
    </div>

    <div v-if="slides.length > 1" class="dots">
      <button
        v-for="(s, i) in slides"
        :key="i"
        class="button is-white is-small"
        :class="{ 'is-selected': i === current }"
        type="button"
        :aria-label="`Go to slide ${i+1}`"
        @click="go(i)"
      >•</button>
    </div>

    <div v-if="showThumbs && slides.length > 1" class="thumbs">
      <button
        v-for="(u, i) in slides"
        :key="`t-${i}`"
        class="thumb"
        :class="{ active: i === current }"
        type="button"
        @click="go(i)"
      >
        <img :src="u" :alt="`Thumbnail ${i+1}`" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Product } from '@/types/products'
import { pbFileUrl, PB_COLLECTIONS } from '@/config/env'

const props = withDefaults(defineProps<{
  product: Product
  autoplayMs?: number
  showThumbs?: boolean
}>(), {
  autoplayMs: 4000,
  showThumbs: true,
})

const slides = computed(() => {
  const files = Array.isArray(props.product.images) ? props.product.images : []
  const urls = files.map(f => pbFileUrl(PB_COLLECTIONS.products, props.product.id, f))
  if (urls.length) return urls
  return props.product.cover_image
    ? [pbFileUrl(PB_COLLECTIONS.products, props.product.id, props.product.cover_image)]
    : []
})

const alt = computed(() => props.product.name)
const current = ref(0)
let timer: number | undefined

function next() { if (slides.value.length > 1) current.value = (current.value + 1) % slides.value.length }
function prev() { if (slides.value.length > 1) current.value = (current.value - 1 + slides.value.length) % slides.value.length }
function go(i: number) { if (slides.value.length > 1 && i >= 0 && i < slides.value.length) current.value = i }

function start() {
  stop()
  if (props.autoplayMs > 0 && slides.value.length > 1) {
    timer = window.setInterval(next, props.autoplayMs)
  }
}
function stop() { if (timer) { clearInterval(timer); timer = undefined } }
function pause() { stop() }
function resume() { start() }
function onLoaded() {}

watch(() => props.autoplayMs, start)
watch(slides, () => { current.value = 0; start() })

onMounted(start)
onBeforeUnmount(stop)
</script>

<style scoped>
.product-carousel { position: relative; }
.carousel-viewport { position: relative; overflow: hidden; }
.nav { position: absolute; top: 50%; transform: translateY(-50%); }
.nav.prev { left: .5rem; }
.nav.next { right: .5rem; }
.dots { display: flex; justify-content: center; gap: .25rem; margin-top: .25rem; }
.dots .button.is-selected { font-weight: 700; }
.thumbs { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: .5rem; }
.thumb { border: 0; padding: 0; background: transparent; cursor: pointer; }
.thumb img { width: 64px; height: 48px; object-fit: cover; border-radius: 4px; opacity: .75; }
.thumb.active img { outline: 2px solid rgba(10,10,10,.2); opacity: 1; }
</style>
