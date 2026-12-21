<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import gsap from 'gsap'
import { books, genres, getBooksByGenre } from '@/data/books'
import { useCartStore } from '@/stores/cart'
import BookSpine from '@/components/books/BookSpine.vue'
import BookCover from '@/components/books/BookCover.vue'

const route = useRoute()
const cart = useCartStore()
const root = ref(null)

// Which genres share a shelf (3 shelves, 2 genres each)
const shelfPairs = [
  ['fiction', 'mystery'],
  ['scifi', 'fantasy'],
  ['nonfiction', 'poetry'],
]
const filters = [{ id: 'all', label: 'All' }, ...genres]

// ----- state -----
const query = ref('')
// /books?genre=scifi opens with that genre already selected
const activeGenre = ref(genres.some((g) => g.id === route.query.genre) ? route.query.genre : 'all')
const peek = ref(books[0]) // the book shown in the side panel
const justAdded = ref(false)

// ----- search -----
const term = computed(() => query.value.trim().toLowerCase())

function matches(book) {
  if (!term.value) return true
  return book.title.toLowerCase().includes(term.value) || book.author.toLowerCase().includes(term.value)
}

const matchCount = computed(
  () =>
    books.filter((b) => (activeGenre.value === 'all' || b.genre === activeGenre.value) && matches(b)).length,
)

// ----- shelves (recomputed whenever the genre filter changes) -----
const shelves = computed(() =>
  shelfPairs
    .map((pair, i) => ({
      id: i,
      groups: pair
        .filter((gid) => activeGenre.value === 'all' || gid === activeGenre.value)
        .map((gid) => ({
          genre: genres.find((g) => g.id === gid),
          books: getBooksByGenre(gid),
        })),
    }))
    .filter((shelf) => shelf.groups.length > 0),
)

// ----- side panel helpers -----
const genreLabel = computed(() => genres.find((g) => g.id === peek.value.genre)?.label)
const stars = computed(() => {
  const n = Math.round(peek.value.rating)
  return '★'.repeat(n) + '☆'.repeat(5 - n)
})

function addPeek() {
  cart.add({ id: peek.value.id, type: 'book', name: peek.value.title, price: peek.value.price })
  justAdded.value = true
  setTimeout(() => (justAdded.value = false), 1400)
}

// ----- animation -----
let ctx

function animateSpines() {
  if (!root.value) return
  gsap.fromTo(
    root.value.querySelectorAll('.spine'),
    { y: 90, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.025,
      clearProps: 'opacity,transform', // hand control back to the CSS classes
    },
  )
}

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.lib-fade', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.2 })
  }, root.value)
  animateSpines()
})

onBeforeUnmount(() => ctx?.revert())

// Changing genre → books slide back in
watch(activeGenre, async () => {
  await nextTick()
  animateSpines()
})
</script>

<template>
  <div ref="root" class="pb-10 pt-36">
    <!-- Page title -->
    <header class="mx-auto max-w-7xl px-6 text-center">
      <p class="lib-fade font-hand text-3xl text-accent">Welcome to</p>
      <h1 class="lib-fade font-display text-7xl font-black leading-none md:text-[9rem]">
        The <em class="text-accent">Library</em>
      </h1>
      <p class="lib-fade mx-auto mt-6 max-w-md text-ink/70">
        {{ books.length }} stories on the shelves. Hover a spine to pull it out, click to open it.
      </p>
    </header>

    <!-- Card-catalogue search -->
    <div class="lib-fade mx-auto mt-12 max-w-3xl px-6">
      <div class="relative rounded-lg border border-gold/60 bg-[#efe3c8] p-1.5 shadow-lg">
        <label class="flex items-center gap-4 rounded-md border border-dashed border-ink/25 px-5 py-4">
          <span class="shrink-0 font-hand text-2xl text-accent">Search the catalogue</span>
          <input
            v-model="query"
            type="search"
            placeholder="a title, an author…"
            class="w-full bg-transparent font-display text-xl outline-none placeholder:italic placeholder:text-ink/30"
          />
        </label>
        <!-- drawer pull -->
        <span
          class="absolute -bottom-2 left-1/2 h-4 w-16 -translate-x-1/2 rounded-b-full bg-linear-to-b from-gold to-[#8a6420]"
        ></span>
      </div>
    </div>

    <!-- Brass genre plates -->
    <div class="lib-fade mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-3 px-6">
      <button
        v-for="g in filters"
        :key="g.id"
        class="rounded-sm px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] shadow-md transition-all duration-300"
        :class="
          activeGenre === g.id
            ? 'bg-ink text-gold'
            : 'bg-linear-to-b from-[#f0cf84] to-[#a97a2c] text-wood-dark hover:-translate-y-0.5'
        "
        @click="activeGenre = g.id"
      >
        {{ g.label }}
      </button>
    </div>

    <p v-if="term" class="mt-6 text-center text-sm text-ink/60">
      {{ matchCount ? matchCount + (matchCount === 1 ? ' book found' : ' books found') : 'Nothing on these shelves yet…' }}
    </p>

    <!-- Bookcase + side panel -->
    <div class="mx-auto mt-14 grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_320px]">
      <!-- THE BOOKCASE -->
      <div class="rounded-2xl border-[14px] border-wood bg-[#1f130c] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]">
        <div v-for="shelf in shelves" :key="shelf.id" class="flex flex-col md:flex-row">
          <div
            v-for="group in shelf.groups"
            :key="group.genre.id"
            class="flex min-w-0 flex-1 flex-col md:border-r md:border-black/40 md:last:border-r-0"
          >
            <!-- The books -->
            <div
              class="flex min-h-[360px] items-end justify-center gap-[3px] bg-linear-to-b from-[#2a190f] to-[#1a0f09] px-4 pt-10"
            >
              <BookSpine
                v-for="book in group.books"
                :key="book.id"
                :book="book"
                :dim="!matches(book)"
                @peek="peek = $event"
              />
            </div>

            <!-- Plank with a brass label plate -->
            <div
              class="relative flex h-11 items-center justify-center bg-linear-to-b from-[#8a5a33] to-[#4a2f21] shadow-[0_12px_20px_rgba(0,0,0,0.5)]"
            >
              <span
                class="rounded-[3px] bg-linear-to-b from-[#f0cf84] to-[#a97a2c] px-5 py-1 font-display text-xs font-bold uppercase tracking-[0.25em] text-wood-dark shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
              >
                {{ group.genre.label }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- SIDE PANEL: the book you are hovering -->
      <aside class="hidden lg:block">
        <div class="sticky top-28">
          <Transition name="peek" mode="out-in">
            <div :key="peek.id" class="rounded-2xl border border-ink/10 bg-cream/70 p-6 backdrop-blur">
              <div class="mx-auto w-40">
                <BookCover :book="peek" />
              </div>

              <p class="mt-6 font-hand text-2xl text-accent">{{ genreLabel }}</p>
              <h2 class="font-display text-3xl font-black leading-tight">{{ peek.title }}</h2>
              <p class="mt-1 text-ink/60">by {{ peek.author }}</p>

              <p class="mt-3 text-sm tracking-widest text-gold">
                {{ stars }} <span class="text-ink/50">{{ peek.rating }}</span>
              </p>
              <p class="mt-4 text-sm leading-relaxed text-ink/70">{{ peek.description }}</p>
              <p class="mt-4 text-xs uppercase tracking-[0.2em] text-ink/50">
                {{ peek.pages }} pages · {{ peek.year }}
              </p>

              <div class="mt-6 flex items-center justify-between">
                <span class="font-display text-2xl font-bold">${{ peek.price.toFixed(2) }}</span>
                <RouterLink
                  :to="'/books/' + peek.id"
                  class="ink-link text-xs font-semibold uppercase tracking-[0.2em]"
                >
                  Open book →
                </RouterLink>
              </div>

              <button
                class="mt-4 w-full rounded-full bg-ink py-3 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
                @click="addPeek"
              >
                {{ justAdded ? 'Added ✓' : 'Add to basket' }}
              </button>
            </div>
          </Transition>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.peek-enter-active,
.peek-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.peek-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.peek-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}
</style>