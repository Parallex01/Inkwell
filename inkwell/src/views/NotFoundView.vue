<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'

const root = ref(null)
const stage = ref(null)
const slot = ref(null) // the empty gap on the shelf
const runaway = ref(null) // the missing book
const found = ref(false)

// Size of the missing book
const BOOK_W = 56
const BOOK_H = 230

// Decorative books either side of the gap
const shelfLeft = [
  { w: 44, h: 200, color: '#7a2e2e' },
  { w: 38, h: 170, color: '#d8c7a0' },
  { w: 52, h: 215, color: '#1f4a44' },
]
const shelfRight = [
  { w: 46, h: 190, color: '#5a2d4a' },
  { w: 40, h: 160, color: '#c8963e' },
  { w: 56, h: 220, color: '#3a2f6b' },
  { w: 36, h: 180, color: '#6b7f5e' },
]

let pos = { x: 0, y: 0 } // where the runaway book is right now (px inside the stage)
let ctx

// Keep the book inside the stage and above the plank
function limits() {
  const r = stage.value.getBoundingClientRect()
  return { r, maxX: r.width - BOOK_W - 10, maxY: r.height - BOOK_H - 50 }
}

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.nf-fade', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.2 })

    const { maxX, maxY } = limits()
    pos = { x: gsap.utils.random(20, maxX), y: gsap.utils.random(10, maxY) }
    gsap.set(runaway.value, { x: pos.x, y: pos.y, rotation: -8 })

    // Gentle wobble so it looks nervous
    gsap.to(runaway.value, { rotation: 6, duration: 0.8, repeat: -1, yoyo: true, ease: 'sine.inOut' })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())

// When the pointer gets close, the book jumps away from it
function onMove(e) {
  if (found.value) return

  const { r, maxX, maxY } = limits()
  const px = e.clientX - r.left
  const py = e.clientY - r.top
  const cx = pos.x + BOOK_W / 2
  const cy = pos.y + BOOK_H / 2
  const dx = cx - px
  const dy = cy - py
  const dist = Math.hypot(dx, dy)
  if (dist > 150) return

  // push away from the pointer, then clamp inside the stage
  let tx = gsap.utils.clamp(10, maxX, pos.x + (dx / (dist || 1)) * 160)
  let ty = gsap.utils.clamp(10, maxY, pos.y + (dy / (dist || 1)) * 160)

  // cornered? jump somewhere random instead
  if (Math.hypot(tx + BOOK_W / 2 - px, ty + BOOK_H / 2 - py) < 110) {
    tx = gsap.utils.random(10, maxX)
    ty = gsap.utils.random(10, maxY)
  }

  pos = { x: tx, y: ty }
  gsap.to(runaway.value, {
    x: tx,
    y: ty,
    rotation: gsap.utils.random(-18, 18),
    duration: 0.45,
    ease: 'power3.out',
    overwrite: true,
  })
}

// Caught it! Slide the book back into its slot
function catchBook() {
  if (found.value) return
  found.value = true

  const s = slot.value.getBoundingClientRect()
  const r = stage.value.getBoundingClientRect()

  gsap.killTweensOf(runaway.value)
  gsap.to(runaway.value, {
    x: s.left - r.left,
    y: s.top - r.top,
    rotation: 0,
    duration: 1.2,
    ease: 'elastic.out(1, 0.6)',
  })
}
</script>

<template>
  <div ref="root" class="pb-10 pt-36">
    <header class="mx-auto max-w-3xl px-6 text-center">
      <p class="nf-fade font-hand text-3xl text-accent">Oh no…</p>
      <h1 class="nf-fade font-display text-7xl font-black leading-none md:text-[9rem]">
        4<em class="text-accent">0</em>4
      </h1>
      <p class="nf-fade mt-6 font-display text-2xl italic text-ink/70">
        <template v-if="!found">A book has gone missing from the shelf. Can you catch it?</template>
        <template v-else>Caught it! This page is still lost, but the book is back home.</template>
      </p>
      <p v-if="!found" class="nf-fade mt-2 text-sm text-ink/50">(Hint: it’s shy. Tap it if you’re on a phone.)</p>
    </header>

    <!-- The shelf -->
    <div
      ref="stage"
      class="nf-fade relative mx-auto mt-12 h-[460px] max-w-3xl overflow-hidden rounded-2xl border-[12px] border-wood bg-linear-to-b from-[#2a190f] to-[#1a0f09] shadow-2xl"
      @pointermove="onMove"
    >
      <!-- books on the shelf, with a gap in the middle -->
      <div class="absolute inset-x-0 bottom-8 flex items-end justify-center gap-[3px]">
        <div
          v-for="(s, i) in shelfLeft"
          :key="'l' + i"
          class="rounded-[3px] shadow-lg"
          :style="{ width: s.w + 'px', height: s.h + 'px', backgroundColor: s.color }"
        ></div>

        <div
          ref="slot"
          class="grid place-items-center rounded-[3px] border-2 border-dashed border-cream/25 font-display text-2xl text-cream/30"
          :style="{ width: BOOK_W + 'px', height: BOOK_H + 'px' }"
        >
          ?
        </div>

        <div
          v-for="(s, i) in shelfRight"
          :key="'r' + i"
          class="rounded-[3px] shadow-lg"
          :style="{ width: s.w + 'px', height: s.h + 'px', backgroundColor: s.color }"
        ></div>
      </div>

      <!-- plank -->
      <div class="absolute inset-x-0 bottom-0 h-8 bg-linear-to-b from-[#8a5a33] to-[#4a2f21] shadow-[0_-10px_20px_rgba(0,0,0,0.4)]"></div>

      <!-- THE RUNAWAY BOOK -->
      <button
        ref="runaway"
        data-cursor="Catch"
        class="absolute left-0 top-0 flex items-center justify-center overflow-hidden rounded-[3px] bg-accent text-gold shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
        :style="{ width: BOOK_W + 'px', height: BOOK_H + 'px' }"
        aria-label="Catch the missing book"
        @click="catchBook"
      >
        <span class="absolute inset-x-0 top-[7%] h-[2px] bg-current opacity-60"></span>
        <span class="absolute inset-x-0 bottom-[7%] h-[2px] bg-current opacity-60"></span>
        <span class="font-display text-2xl font-black [writing-mode:vertical-rl]">404</span>
        <span class="pointer-events-none absolute inset-0 bg-linear-to-r from-white/20 via-transparent to-black/30"></span>
      </button>
    </div>

    <!-- Ways back (always available) -->
    <div class="nf-fade mt-12 flex flex-wrap justify-center gap-4 px-6">
      <RouterLink
        to="/"
        class="rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
      >
        Back home
      </RouterLink>
      <RouterLink
        to="/books"
        class="rounded-full border border-ink/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
      >
        Visit the library
      </RouterLink>
    </div>
  </div>
</template>