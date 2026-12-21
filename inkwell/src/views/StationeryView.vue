<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { stationery, stationeryCategories, getStationeryByCategory } from '@/data/stationery'
import { useCartStore } from '@/stores/cart'
import StationeryArt from '@/components/stationery/StationeryArt.vue'

const cart = useCartStore()
const root = ref(null)
const underline = ref(null)

// Which drawing belongs to which product id
const kindById = {
  1: 'pen',
  2: 'notebook',
  3: 'tin',
  4: 'washi',
  5: 'brush',
  6: 'seal',
  7: 'journal',
  8: 'notes',
}

// Slight tilts so the cards look casually placed on the mat
const tilts = ['-1.5deg', '1deg', '-0.5deg', '1.5deg']

// ----- state -----
const category = ref('all')
const items = computed(() => getStationeryByCategory(category.value))

// reactive() = an object whose changes Vue tracks.
// chosen[productId] = index of the selected colour (0 if never touched)
const chosen = reactive({})
const colorIndex = (item) => chosen[item.id] ?? 0
const colorOf = (item) => item.colors[colorIndex(item)]

function countFor(id) {
  return getStationeryByCategory(id).length
}

const added = ref(null)
function addItem(item) {
  const color = colorOf(item)
  cart.add({
    id: item.id,
    type: 'stationery',
    name: item.name + ' (' + color.name + ')',
    price: item.price,
    variant: color.name, // same item in another colour = a separate cart line
  })
  added.value = item.id
  setTimeout(() => (added.value = null), 1400)
}

// ----- animation -----
let ctx

function animateCards() {
  if (!root.value) return
  gsap.fromTo(
    root.value.querySelectorAll('.sta-card'),
    { y: 60, opacity: 0, scale: 0.92 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.7,
      ease: 'back.out(1.5)',
      stagger: 0.07,
      clearProps: 'opacity,transform',
    },
  )
}

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.sta-fade', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.2 })

    // The underline "draws itself" like a pen stroke
    const path = underline.value
    const length = path.getTotalLength()
    gsap.fromTo(
      path,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', delay: 0.6 },
    )
  }, root.value)

  animateCards()
})

onBeforeUnmount(() => ctx?.revert())

watch(category, async () => {
  await nextTick()
  animateCards()
})
</script>

<template>
  <div ref="root" class="pb-10 pt-36">
    <!-- Title -->
    <header class="mx-auto max-w-7xl px-6 text-center">
      <p class="sta-fade font-hand text-3xl text-accent">Tools for your thoughts</p>
      <h1 class="sta-fade font-display text-7xl font-black leading-none md:text-[9rem]">Stationery</h1>
      <svg class="sta-fade mx-auto mt-3 h-4 w-72" viewBox="0 0 320 16" fill="none">
        <path
          ref="underline"
          d="M3 9 Q 30 0 60 9 T 120 9 T 180 9 T 240 9 T 317 9"
          stroke="#b5452b"
          stroke-width="4"
          stroke-linecap="round"
        />
      </svg>
      <p class="sta-fade mx-auto mt-6 max-w-md text-ink/70">
        Pick a colour and watch it change. Every piece is chosen for how it feels in the hand.
      </p>
    </header>

    <!-- Category stickers -->
    <div class="sta-fade mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-3 px-6">
      <button
        v-for="(cat, i) in stationeryCategories"
        :key="cat.id"
        class="rounded-full border-2 border-ink px-6 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300"
        :class="
          category === cat.id
            ? 'bg-ink text-cream ' + (i % 2 ? 'rotate-2' : '-rotate-2')
            : 'hover:-translate-y-1 hover:bg-gold/30'
        "
        @click="category = cat.id"
      >
        {{ cat.label }} <span class="opacity-50">{{ countFor(cat.id) }}</span>
      </button>
    </div>

    <!-- THE CUTTING MAT -->
    <div class="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
      <div
        class="relative rounded-3xl p-6 pt-14 shadow-[0_40px_70px_-25px_rgba(0,0,0,0.6)] md:p-10 md:pt-16"
        style="
          background-color: #3f5a4a;
          background-image: linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
            linear-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.12) 1px, transparent 1px);
          background-size: 24px 24px, 24px 24px, 120px 120px, 120px 120px;
        "
      >
        <!-- Mat label + ruler -->
        <p class="absolute left-6 top-4 font-hand text-xl text-cream/60 md:left-10">
          Inkwell cutting mat · 24 × 18
        </p>
        <div
          class="absolute right-6 top-5 hidden h-3 w-56 md:right-10 md:block"
          style="background-image: repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.5) 0 1px, transparent 1px 10px)"
        ></div>

        <!-- Product cards -->
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <article
            v-for="(item, i) in items"
            :key="item.id"
            class="sta-card group relative"
            :style="{ rotate: tilts[i % 4] }"
          >
            <div
              class="relative rounded-xl bg-cream p-5 pb-6 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:-translate-y-2"
            >
              <!-- piece of tape -->
              <span class="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-gold/70 shadow-sm"></span>

              <!-- the drawing -->
              <div
                class="mx-auto aspect-square w-full max-w-[190px] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105"
              >
                <StationeryArt :kind="kindById[item.id]" :color="colorOf(item).hex" class="h-full w-full" />
              </div>

              <div class="mt-3 flex items-start justify-between gap-2">
                <div>
                  <h3 class="font-display text-lg font-bold leading-tight">{{ item.name }}</h3>
                  <p class="font-hand text-xl leading-none text-accent">{{ colorOf(item).name }}</p>
                </div>
                <span class="font-display text-lg font-bold">${{ item.price.toFixed(2) }}</span>
              </div>

              <p class="mt-2 text-xs leading-relaxed text-ink/60">{{ item.description }}</p>

              <!-- colour dots -->
              <div class="mt-4 flex items-center gap-2">
                <button
                  v-for="(c, ci) in item.colors"
                  :key="c.name"
                  class="h-6 w-6 rounded-full border border-ink/20 transition-all duration-300"
                  :class="
                    colorIndex(item) === ci
                      ? 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-cream'
                      : 'hover:scale-110'
                  "
                  :style="{ backgroundColor: c.hex }"
                  :aria-label="c.name"
                  @click="chosen[item.id] = ci"
                ></button>
              </div>

              <button
                class="mt-5 w-full rounded-full bg-ink py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
                @click="addItem(item)"
              >
                {{ added === item.id ? 'Added ✓' : 'Add to basket' }}
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- Cross-link back to books -->
    <section class="mx-auto mt-24 max-w-3xl px-6 text-center">
      <p class="font-hand text-3xl text-accent">Pair it with a story</p>
      <h2 class="mt-2 font-display text-4xl font-black leading-tight md:text-5xl">
        A good pen deserves <span class="italic text-accent">a good book.</span>
      </h2>
      <RouterLink
        to="/books"
        data-cursor="Browse"
        class="mt-8 inline-block rounded-full border border-ink/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
      >
        Visit the library
      </RouterLink>
    </section>
  </div>
</template>