<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import gsap from 'gsap'
import { useCartStore } from '@/stores/cart'
import { stopScroll, startScroll } from '@/composables/useSmoothScroll'

const cart = useCartStore()
const route = useRoute()

const links = [
  { to: '/', label: 'Home', note: 'Where it begins' },
  { to: '/books', label: 'The Library', note: 'Shelves of stories' },
  { to: '/stationery', label: 'Stationery', note: 'Tools for your thoughts' },
  { to: '/about', label: 'Our Story', note: 'Ink in our veins' },
  { to: '/contact', label: 'Contact', note: 'Say hello' },
]

// ----- scroll behaviour -----
const hidden = ref(false) // slide away when scrolling down
const scrolled = ref(false) // get a background after a little scrolling
const progress = ref(0) // 0 → 1 reading progress
let lastY = 0

function onScroll() {
  const y = window.scrollY
  scrolled.value = y > 40
  if (!menuOpen.value) hidden.value = y > lastY && y > 200
  lastY = y

  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(y / max, 1) : 0
}

function onKey(e) {
  if (e.key === 'Escape' && menuOpen.value) closeMenu()
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})

// ----- full-screen menu -----
const menuOpen = ref(false)
const overlay = ref(null)

function openMenu() {
  menuOpen.value = true
  hidden.value = false
  stopScroll()

  nextTick(() => {
    const el = overlay.value
    gsap.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power4.inOut' },
    )
    gsap.fromTo(
      el.querySelectorAll('.menu-item'),
      { yPercent: 110 },
      { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07, delay: 0.4 },
    )
  })
}

function closeMenu() {
  gsap.to(overlay.value, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: 0.7,
    ease: 'power4.inOut',
    onComplete: () => {
      menuOpen.value = false
      startScroll()
    },
  })
}

// When the page changes, close the menu instantly (the curtain hides it)
watch(
  () => route.path,
  () => {
    if (menuOpen.value) {
      menuOpen.value = false
      startScroll()
    }
  },
)

// ----- cart badge pops when the count changes -----
const badge = ref(null)
watch(
  () => cart.count,
  async () => {
    await nextTick()
    if (badge.value) {
      gsap.fromTo(badge.value, { scale: 1.8 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
    }
  },
)
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out"
    :class="[
      hidden ? '-translate-y-full' : 'translate-y-0',
      scrolled ? 'bg-paper/80 backdrop-blur-md' : 'bg-transparent',
    ]"
  >
    <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
      <!-- Logo -->
      <RouterLink to="/" class="group flex items-center gap-2" aria-label="Inkwell and Co. home">
        <svg
          class="h-7 w-7 text-accent transition-transform duration-500 group-hover:rotate-12"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2C12 2 5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z" />
        </svg>
        <span class="font-display text-2xl font-black tracking-tight">
          Inkwell<span class="text-accent">&amp;</span>Co.
        </span>
      </RouterLink>

      <!-- Desktop links -->
      <nav class="hidden items-center gap-10 md:flex">
        <RouterLink
          v-for="link in links.slice(1)"
          :key="link.to"
          :to="link.to"
          class="ink-link text-xs font-medium uppercase tracking-[0.2em]"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <!-- Right side: cart + menu -->
      <div class="flex items-center gap-3">
        <RouterLink
          to="/cart"
          class="relative grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-cream"
          aria-label="Cart"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 7h12l1 13H5L6 7z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          <span
            v-if="cart.count"
            ref="badge"
            class="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-cream"
          >
            {{ cart.count }}
          </span>
        </RouterLink>

        <button
          class="flex h-11 items-center gap-3 rounded-full bg-ink px-5 text-xs font-medium uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
          @click="openMenu"
        >
          Menu
          <span class="flex flex-col gap-1">
            <i class="block h-px w-4 bg-current"></i>
            <i class="block h-px w-4 bg-current"></i>
          </span>
        </button>
      </div>
    </div>

    <!-- Reading progress line -->
    <div
      class="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
      :style="{ transform: 'scaleX(' + progress + ')' }"
    ></div>
  </header>

  <!-- Full-screen "Table of Contents" menu.
       It sits OUTSIDE the header on purpose: a moving (transformed) parent
       would break position: fixed. -->
  <div
    v-if="menuOpen"
    ref="overlay"
    class="fixed inset-0 z-[60] flex flex-col bg-wood-dark text-cream"
  >
    <div class="flex items-center justify-between px-6 py-4">
      <span class="font-hand text-3xl text-gold">Table of Contents</span>
      <button
        class="rounded-full border border-cream/30 px-5 py-2 text-xs uppercase tracking-[0.2em] transition hover:bg-cream hover:text-ink"
        @click="closeMenu"
      >
        Close ✕
      </button>
    </div>

    <nav class="flex flex-1 flex-col justify-center px-6 md:px-16">
      <RouterLink
        v-for="(link, i) in links"
        :key="link.to"
        :to="link.to"
        class="group block overflow-hidden border-b border-cream/10 py-2 md:py-3"
      >
        <span class="menu-item flex items-baseline gap-4 md:gap-8">
          <span class="font-hand text-2xl text-gold md:text-3xl">
            {{ String(i + 1).padStart(2, '0') }}
          </span>
          <span
            class="font-display text-5xl font-black transition-all duration-500 group-hover:translate-x-4 group-hover:italic group-hover:text-gold md:text-8xl"
          >
            {{ link.label }}
          </span>
          <span class="ml-auto hidden font-hand text-2xl text-cream/50 md:block">
            {{ link.note }}
          </span>
        </span>
      </RouterLink>
    </nav>

    <div class="flex flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-cream/60">
      <span>hello@inkwell.co</span>
      <span>Open daily · 9am – 8pm</span>
    </div>
  </div>
</template>