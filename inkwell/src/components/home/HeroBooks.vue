<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { books } from '@/data/books'
import BookCover from '@/components/books/BookCover.vue'

const root = ref(null)

// The 5 featured books float in the hero
const stageBooks = books.filter((b) => b.featured).slice(0, 5)

// Where each book sits. left/top/w are % of the stage, rot = resting tilt (deg),
// depth = how strongly it reacts to the mouse. Play with these numbers!
const layout = [
  { left: '4%', top: '16%', w: 30, rot: -12, depth: 0.6 },
  { left: '32%', top: '0%', w: 36, rot: 6, depth: 1.0 },
  { left: '66%', top: '18%', w: 30, rot: 13, depth: 0.8 },
  { left: '18%', top: '46%', w: 34, rot: -4, depth: 1.2 },
  { left: '56%', top: '50%', w: 28, rot: -15, depth: 0.5 },
]

// Plain arrays that collect the DOM elements (filled by function refs below)
const outers = []
const inners = []

let ctx // gsap context: lets us clean up every animation in one go
let move = [] // fast "follow the mouse" setters, one set per book

onMounted(() => {
  ctx = gsap.context(() => {
    // Headline lines slide up out of their masks
    gsap.from('.hero-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 0.3 })
    // Everything marked .hero-fade drifts in
    gsap.from('.hero-fade', { opacity: 0, y: 24, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.9 })

    inners.forEach((el, i) => {
      const { rot } = layout[i]
      gsap.set(el, { rotation: rot, transformPerspective: 900 })

      // Entrance: fly up and settle
      gsap.from(el, {
        yPercent: 70,
        opacity: 0,
        scale: 0.8,
        rotation: rot + 25,
        duration: 1.2,
        ease: 'power4.out',
        delay: 0.4 + i * 0.12,
      })

      // Endless gentle floating
      gsap.to(el, {
        y: i % 2 ? 16 : -16,
        duration: gsap.utils.random(2.4, 3.8),
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1.5 + i * 0.2,
      })
    })

    // quickTo = very fast setters used on every mouse move
    move = outers.map((outer, i) => ({
      x: gsap.quickTo(outer, 'x', { duration: 0.8, ease: 'power3' }),
      y: gsap.quickTo(outer, 'y', { duration: 0.8, ease: 'power3' }),
      ry: gsap.quickTo(inners[i], 'rotationY', { duration: 0.8, ease: 'power3' }),
      rx: gsap.quickTo(inners[i], 'rotationX', { duration: 0.8, ease: 'power3' }),
    }))
  }, root.value)
})

onBeforeUnmount(() => ctx?.revert())

function onMove(e) {
  const rect = root.value.getBoundingClientRect()
  // nx, ny go from -1 (left/top) to +1 (right/bottom)
  const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
  const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1

  layout.forEach((cfg, i) => {
    move[i]?.x(nx * -40 * cfg.depth)
    move[i]?.y(ny * -30 * cfg.depth)
    move[i]?.ry(nx * 22 * cfg.depth)
    move[i]?.rx(ny * -16 * cfg.depth)
  })
}

function onLeave() {
  move.forEach((m) => {
    m.x(0)
    m.y(0)
    m.ry(0)
    m.rx(0)
  })
}
</script>

<template>
  <section
    ref="root"
    class="relative min-h-screen overflow-hidden pt-28"
    style="background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 39px, rgba(74, 47, 33, 0.07) 39px, rgba(74, 47, 33, 0.07) 40px)"
    @mousemove="onMove"
    @mouseleave="onLeave"
  >
    <!-- Red notebook margin line -->
    <div class="pointer-events-none absolute inset-y-0 left-6 hidden w-px bg-accent/30 md:left-20 md:block"></div>
    <!-- Warm glow behind the books -->
    <div class="pointer-events-none absolute right-[-10%] top-[10%] h-[600px] w-[600px] rounded-full bg-gold/25 blur-3xl"></div>

    <div
      class="relative mx-auto grid min-h-[calc(100vh-7rem)] max-w-7xl items-center gap-10 px-6 md:pl-32 lg:grid-cols-[1.05fr_1fr]"
    >
      <!-- LEFT: text -->
      <div class="relative z-10 py-10">
        <p class="hero-fade font-hand text-3xl text-accent">Books &amp; stationery · est. 1994</p>

        <!-- Each line sits in an overflow-hidden "mask" so it can slide up into view -->
        <h1 class="mt-4 font-display text-6xl font-black leading-[0.95] md:text-8xl">
          <span class="block overflow-hidden pb-2"><span class="hero-line block">Every page</span></span>
          <span class="block overflow-hidden pb-2">
            <span class="hero-line block">is a <em class="text-accent">doorway</em>.</span>
          </span>
        </h1>

        <p class="hero-fade mt-8 max-w-md text-lg leading-relaxed text-ink/70">
          Step into a shop of well-loved stories, beautiful paper and pens that make you want to write back.
        </p>

        <div class="hero-fade mt-10 flex flex-wrap gap-4">
          <RouterLink
            to="/books"
            data-cursor="Enter"
            class="rounded-full bg-ink px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
          >
            Enter the library
          </RouterLink>
          <RouterLink
            to="/stationery"
            class="rounded-full border border-ink/30 px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] transition hover:border-ink hover:bg-ink hover:text-cream"
          >
            Browse stationery
          </RouterLink>
        </div>
      </div>

      <!-- RIGHT: floating books -->
      <div class="relative h-[480px] sm:h-[560px] lg:h-[680px]" style="perspective: 1200px">
        <div
          v-for="(book, i) in stageBooks"
          :key="book.id"
          :ref="(el) => (outers[i] = el)"
          class="absolute"
          :style="{ left: layout[i].left, top: layout[i].top, width: layout[i].w + '%' }"
        >
          <div :ref="(el) => (inners[i] = el)">
            <RouterLink :to="'/books/' + book.id" data-cursor="Open" class="block">
              <BookCover :book="book" />
            </RouterLink>
          </div>
        </div>

        <!-- Rotating text badge -->
        <div class="pointer-events-none absolute bottom-0 left-0 z-20 hidden text-ink sm:block">
          <svg viewBox="0 0 200 200" class="h-32 w-32 animate-[spin_18s_linear_infinite]">
            <defs>
              <path id="badge-circle" d="M100,100 m-75,0 a75,75 0 1,1 150,0 a75,75 0 1,1 -150,0" />
            </defs>
            <text font-size="14" fill="currentColor" font-weight="600">
              <textPath href="#badge-circle" textLength="465" lengthAdjust="spacing">
                HANDPICKED • SINCE 1994 • READ SLOWLY •
              </textPath>
            </text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>