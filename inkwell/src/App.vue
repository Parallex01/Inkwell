<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { RouterView, useRouter, START_LOCATION } from 'vue-router'
import gsap from 'gsap'

import {
  initSmoothScroll,
  destroySmoothScroll,
  scrollToTop,
} from '@/composables/useSmoothScroll'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import CustomCursor from '@/components/layout/CustomCursor.vue'

const router = useRouter()
const curtain = ref(null)
const curtainLabel = ref('')

// What the curtain says for each route name
const titles = {
  home: 'Home',
  books: 'The Library',
  'book-detail': 'The Library',
  stationery: 'Stationery',
  about: 'Our Story',
  contact: 'Contact',
  cart: 'Your Basket',
  'not-found': 'Lost Pages',
}

let covered = false
let removeBefore, removeAfter

onMounted(() => {
  initSmoothScroll()
  gsap.set(curtain.value, { yPercent: 100 }) // start hidden below the screen

  // BEFORE the page changes: slide the curtain up and wait for it
  removeBefore = router.beforeEach(async (to, from) => {
    if (from === START_LOCATION || to.path === from.path || covered) return
    covered = true
    curtainLabel.value = titles[to.name] ?? ''

    await new Promise((resolve) => {
      gsap.fromTo(
        curtain.value,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.7, ease: 'power4.inOut', onComplete: resolve },
      )
    })
  })

  // AFTER the page changed: jump to the top, then lift the curtain away
  removeAfter = router.afterEach(async () => {
    if (!covered) return
    await nextTick()
    scrollToTop(true)
    gsap.to(curtain.value, {
      yPercent: -100,
      duration: 0.8,
      delay: 0.2,
      ease: 'power4.inOut',
      onComplete: () => {
        covered = false
        gsap.set(curtain.value, { yPercent: 100 })
      },
    })
  })
})

onBeforeUnmount(() => {
  removeBefore?.()
  removeAfter?.()
  destroySmoothScroll()
})
</script>

<template>
  <div class="min-h-screen">
    <CustomCursor />
    <AppNavbar />

    <main>
      <RouterView :key="$route.path" />
    </main>

    <AppFooter />

    <!-- The page curtain -->
    <div
      ref="curtain"
      class="pointer-events-none fixed inset-0 z-[90] flex flex-col items-center justify-center bg-wood-dark text-cream"
    >
      <span class="font-hand text-3xl text-gold">Turning the page…</span>
      <span class="mt-2 font-display text-6xl font-black italic md:text-8xl">
        {{ curtainLabel }}
      </span>
      <span class="mt-8 h-px w-24 bg-gold"></span>
    </div>
  </div>
</template>