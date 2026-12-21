<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { moods, getBooksByMood } from '@/data/books'
import { useCartStore } from '@/stores/cart'
import BookCover from '@/components/books/BookCover.vue'

const cart = useCartStore()

// The section's background colour for each mood
const colors = {
  curious: '#1f4a44',
  cozy: '#7a4a1f',
  brave: '#8f2d1b',
  dreamy: '#3a2f6b',
}

const lines = {
  curious: 'Puzzles, big questions and the thrill of finding out.',
  cozy: 'Warm stories for slow evenings and second cups of tea.',
  brave: 'Quests, courage and the nerve to begin.',
  dreamy: 'Stars, poems and pages that drift.',
}

const section = ref(null)
const wipe = ref(null) // the layer that "ripples" the new colour in
const fan = ref(null)

const active = ref('cozy')
const baseColor = ref(colors.cozy) // colour currently showing
const wipeColor = ref(colors.cozy) // colour that is rippling in
const hovered = ref(1) // which book in the fan is lifted
const justAdded = ref(null)

const picks = computed(() => getBooksByMood(active.value).slice(0, 3))
const current = computed(() => picks.value[hovered.value] ?? picks.value[0])

// Fan layout: x = sideways (% of the book's own width), r = rotation, y = drop
const poses = [
  { x: -78, r: -12, y: 14, z: 1 },
  { x: 0, r: 0, y: 0, z: 3 },
  { x: 78, r: 12, y: 14, z: 2 },
]

function innerStyle(i) {
  const p = poses[i]
  const lifted = hovered.value === i
  const y = lifted ? -28 : p.y
  const r = lifted ? p.r * 0.3 : p.r
  return { transform: `translateX(${p.x}%) translateY(${y}px) rotate(${r}deg)` }
}

const outerZ = (i) => (hovered.value === i ? 10 : poses[i].z)

onMounted(() => {
  // Start with the ripple layer fully hidden
  gsap.set(wipe.value, { clipPath: 'circle(0px at 0px 0px)' })
})

// Click a word: ripple the new colour out from the click point
function pick(id, event) {
  if (id === active.value) return

  const rect = section.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  gsap.killTweensOf(wipe.value)
  baseColor.value = wipeColor.value // in case we clicked mid-ripple
  wipeColor.value = colors[id]
  active.value = id
  hovered.value = 1

  gsap.fromTo(
    wipe.value,
    { clipPath: `circle(0px at ${x}px ${y}px)` },
    {
      clipPath: `circle(2400px at ${x}px ${y}px)`,
      duration: 0.9,
      ease: 'power3.inOut',
      onComplete: () => {
        baseColor.value = colors[id]
        gsap.set(wipe.value, { clipPath: 'circle(0px at 0px 0px)' })
      },
    },
  )
}

// New mood → the fan deals itself in
watch(active, async () => {
  await nextTick()
  if (!fan.value) return
  gsap.fromTo(
    Array.from(fan.value.children),
    { y: 90, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.5)', stagger: 0.1, delay: 0.25 },
  )
  ScrollTrigger.refresh()
})

function addBook(book) {
  cart.add({ id: book.id, type: 'book', name: book.title, price: book.price })
  justAdded.value = book.id
  setTimeout(() => (justAdded.value = null), 1400)
}
</script>

<template>
  <section ref="section" class="relative overflow-hidden py-24 text-cream md:py-32">
    <!-- Two colour layers: the current one, and the one rippling in on top -->
    <div class="absolute inset-0" :style="{ backgroundColor: baseColor }"></div>
    <div ref="wipe" class="absolute inset-0" :style="{ backgroundColor: wipeColor }"></div>

    <div class="relative mx-auto grid max-w-6xl items-center gap-16 px-6 lg:grid-cols-[1.1fr_0.9fr]">
      <!-- LEFT: giant mood words -->
      <div>
        <p class="font-hand text-3xl text-gold">Today I feel…</p>

        <div class="mt-4 flex flex-col">
          <button
            v-for="(mood, i) in moods"
            :key="mood.id"
            class="flex items-baseline gap-4 text-left leading-[0.95]"
            data-cursor="Feel"
            @click="pick(mood.id, $event)"
          >
            <span class="font-hand text-xl text-gold">0{{ i + 1 }}</span>
            <span
              class="font-display text-6xl font-black transition-all duration-500 sm:text-7xl lg:text-8xl"
              :class="
                active === mood.id
                  ? 'translate-x-4 italic text-cream'
                  : 'text-transparent [-webkit-text-stroke:1.5px_rgba(251,247,240,0.55)] hover:text-cream/25'
              "
            >
              {{ mood.label }}
            </span>
          </button>
        </div>

        <p class="mt-8 max-w-sm text-lg text-cream/75">{{ lines[active] }}</p>
        <RouterLink
          to="/books"
          class="ink-link mt-6 inline-block text-xs font-medium uppercase tracking-[0.25em] text-gold"
        >
          Explore all books →
        </RouterLink>
      </div>

      <!-- RIGHT: fanned books + caption -->
      <div>
        <div ref="fan" class="relative mx-auto h-[330px] w-full max-w-[400px]">
          <div
            v-for="(book, i) in picks"
            :key="active + '-' + book.id"
            class="absolute bottom-0 left-1/2 -ml-[21%] w-[42%]"
            :style="{ zIndex: outerZ(i) }"
            @mouseenter="hovered = i"
          >
            <div class="origin-bottom transition-all duration-500 ease-out" :style="innerStyle(i)">
              <RouterLink :to="'/books/' + book.id" data-cursor="View" class="block">
                <BookCover :book="book" />
              </RouterLink>
            </div>
          </div>
        </div>

        <!-- Caption for the lifted book -->
        <div
          v-if="current"
          class="mx-auto mt-10 flex max-w-[400px] items-end justify-between gap-4 border-t border-cream/20 pt-5"
        >
          <div>
            <h3 class="font-display text-2xl font-bold leading-tight">{{ current.title }}</h3>
            <p class="mt-1 text-sm text-cream/60">{{ current.author }} · ${{ current.price.toFixed(2) }}</p>
          </div>
          <button
            class="shrink-0 rounded-full bg-cream px-5 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-ink transition hover:bg-gold"
            @click="addBook(current)"
          >
            {{ justAdded === current.id ? 'Added ✓' : 'Add' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>