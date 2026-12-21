<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { books, genres, moods, getBookById } from '@/data/books'
import { useCartStore } from '@/stores/cart'
import Book3D from '@/components/books/Book3D.vue'
import BookCover from '@/components/books/BookCover.vue'

// The router passes the :id from the URL in as a prop
const props = defineProps({ id: String })

const cart = useCartStore()
const root = ref(null)

const book = computed(() => getBookById(props.id))
// The tab shows the book's name, e.g. "Paper Moons by Sana Okafor | Inkwell & Co."
watch(
  book,
  (b) => {
    document.title = b ? `${b.title} by ${b.author} | Inkwell & Co.` : 'Book not found | Inkwell & Co.'
  },
  { immediate: true },
)
const isOpen = ref(false)
const qty = ref(1)
const justAdded = ref(false)

const genreLabel = computed(() => genres.find((g) => g.id === book.value?.genre)?.label)
const moodChips = computed(() => moods.filter((m) => book.value?.moods.includes(m.id)))
const stars = computed(() => {
  const n = Math.round(book.value.rating)
  return '★'.repeat(n) + '☆'.repeat(5 - n)
})
const subtotal = computed(() => (book.value.price * qty.value).toFixed(2))

// Same genre first, then shared moods
const related = computed(() => {
  const current = book.value
  return books
    .filter((b) => b.id !== current.id && (b.genre === current.genre || b.moods.some((m) => current.moods.includes(m))))
    .sort((a, b) => Number(b.genre === current.genre) - Number(a.genre === current.genre))
    .slice(0, 4)
})

// Previous / next book in the catalogue (wraps around)
const neighbours = computed(() => {
  const i = books.findIndex((b) => b.id === book.value.id)
  return {
    prev: books[(i - 1 + books.length) % books.length],
    next: books[(i + 1) % books.length],
  }
})

function addToCart() {
  cart.add(
    { id: book.value.id, type: 'book', name: book.value.title, price: book.value.price },
    qty.value,
  )
  justAdded.value = true
  setTimeout(() => (justAdded.value = false), 1600)
}

let ctx
onMounted(() => {
  if (!book.value) return
  ctx = gsap.context(() => {
    gsap.from('.det-fade', {
      opacity: 0,
      y: 30,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.1,
      delay: 0.25,
    })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div v-if="book" ref="root" class="pb-10 pt-32">
    <div class="mx-auto max-w-7xl px-6">
      <RouterLink to="/books" class="det-fade ink-link text-xs font-medium uppercase tracking-[0.25em]">
        ← Back to the library
      </RouterLink>

      <div class="mt-10 grid items-center gap-12 lg:grid-cols-2">
        <!-- LEFT: the 3D book -->
        <div class="relative">
          <!-- colour glow taken from the book -->
          <div
            class="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
            :style="{ backgroundColor: book.spine.color }"
          ></div>

          <Book3D :book="book" :open="isOpen" />

          <div class="det-fade mt-2 flex flex-col items-center gap-4">
            <p class="text-xs uppercase tracking-[0.25em] text-ink/50">Drag the book to turn it</p>
            <button
              data-cursor="Open"
              class="rounded-full border border-ink/30 px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
              @click="isOpen = !isOpen"
            >
              {{ isOpen ? 'Close the book' : 'Open the book' }}
            </button>
          </div>
        </div>

        <!-- RIGHT: details -->
        <div>
          <p class="det-fade font-hand text-3xl text-accent">{{ genreLabel }}</p>
          <h1 class="det-fade mt-2 font-display text-5xl font-black leading-[1.02] md:text-7xl">
            {{ book.title }}
          </h1>
          <p class="det-fade mt-3 text-xl italic text-ink/60">by {{ book.author }}</p>

          <p class="det-fade mt-4 text-lg tracking-widest text-gold">
            {{ stars }} <span class="text-sm tracking-normal text-ink/50">{{ book.rating }} / 5</span>
          </p>

          <div class="det-fade mt-4 flex flex-wrap gap-2">
            <span
              v-for="m in moodChips"
              :key="m.id"
              class="rounded-full border border-ink/20 px-4 py-1 text-xs uppercase tracking-[0.2em] text-ink/70"
            >
              {{ m.label }}
            </span>
          </div>

          <p class="det-fade mt-6 max-w-lg text-lg leading-relaxed text-ink/75">{{ book.description }}</p>

          <!-- Quick facts -->
          <div class="det-fade mt-8 grid max-w-lg grid-cols-3 divide-x divide-ink/15 rounded-2xl border border-ink/15">
            <div class="p-4 text-center">
              <p class="font-display text-2xl font-bold">{{ book.pages }}</p>
              <p class="text-[11px] uppercase tracking-[0.2em] text-ink/50">Pages</p>
            </div>
            <div class="p-4 text-center">
              <p class="font-display text-2xl font-bold">{{ book.year }}</p>
              <p class="text-[11px] uppercase tracking-[0.2em] text-ink/50">Published</p>
            </div>
            <div class="p-4 text-center">
              <p class="font-display text-2xl font-bold">{{ genreLabel }}</p>
              <p class="text-[11px] uppercase tracking-[0.2em] text-ink/50">Genre</p>
            </div>
          </div>

          <!-- Price + quantity + add -->
          <div class="det-fade mt-10">
            <p class="font-display text-4xl font-black">${{ book.price.toFixed(2) }}</p>

            <div class="mt-5 flex max-w-lg flex-wrap items-center gap-4">
              <div class="flex items-center rounded-full border border-ink/20">
                <button class="h-12 w-12 text-xl transition hover:text-accent" @click="qty = Math.max(1, qty - 1)">
                  −
                </button>
                <span class="w-8 text-center font-display text-xl font-bold">{{ qty }}</span>
                <button class="h-12 w-12 text-xl transition hover:text-accent" @click="qty = Math.min(9, qty + 1)">
                  +
                </button>
              </div>

              <button
                class="flex-1 rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
                @click="addToCart"
              >
                {{ justAdded ? 'Added to basket ✓' : 'Add to basket · $' + subtotal }}
              </button>
            </div>

            <p class="mt-4 text-sm text-ink/50">Free gift wrapping · Ships in 2–3 days</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Readers also borrowed -->
    <section v-if="related.length" class="mx-auto mt-32 max-w-4xl px-6">
      <p class="font-hand text-3xl text-accent">Readers also borrowed</p>
      <div class="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
        <RouterLink
          v-for="b in related"
          :key="b.id"
          :to="'/books/' + b.id"
          data-cursor="View"
          class="group block"
        >
          <div class="transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-1">
            <BookCover :book="b" />
          </div>
          <h3 class="mt-4 font-display text-lg font-bold leading-tight">{{ b.title }}</h3>
          <p class="text-sm text-ink/60">{{ b.author }}</p>
        </RouterLink>
      </div>
    </section>

    <!-- Previous / next -->
    <section class="mx-auto mt-24 flex max-w-4xl justify-between gap-6 border-t border-ink/15 px-6 pt-8">
      <RouterLink :to="'/books/' + neighbours.prev.id" class="group max-w-[45%]">
        <p class="text-xs uppercase tracking-[0.25em] text-ink/50">← Previous</p>
        <p class="mt-1 font-display text-xl font-bold transition group-hover:text-accent">
          {{ neighbours.prev.title }}
        </p>
      </RouterLink>
      <RouterLink :to="'/books/' + neighbours.next.id" class="group max-w-[45%] text-right">
        <p class="text-xs uppercase tracking-[0.25em] text-ink/50">Next →</p>
        <p class="mt-1 font-display text-xl font-bold transition group-hover:text-accent">
          {{ neighbours.next.title }}
        </p>
      </RouterLink>
    </section>
  </div>

  <!-- If someone types a wrong id, like /books/999 -->
  <div v-else class="mx-auto max-w-3xl px-6 pb-20 pt-48 text-center">
    <p class="font-hand text-3xl text-accent">Oh no…</p>
    <h1 class="mt-2 font-display text-5xl font-black">This book is missing from the shelf.</h1>
    <RouterLink
      to="/books"
      class="mt-10 inline-block rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
    >
      Back to the library
    </RouterLink>
  </div>
</template>