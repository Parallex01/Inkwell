<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { books, getBookById } from '@/data/books'
import { stationery } from '@/data/stationery'
import { useCartStore } from '@/stores/cart'
import BookCover from '@/components/books/BookCover.vue'
import StationeryArt from '@/components/stationery/StationeryArt.vue'

const cart = useCartStore()
const root = ref(null)
const receipt = ref(null)

// ---------- settings (change these freely) ----------
const FREE_SHIPPING = 30 // free shipping from this subtotal
const SHIPPING = 4.99
const PROMO = { code: 'INKWELL10', rate: 0.1 } // 10% off

// Which drawing belongs to which stationery id (same as the Stationery page)
const kindById = { 1: 'pen', 2: 'notebook', 3: 'tin', 4: 'washi', 5: 'brush', 6: 'seal', 7: 'journal', 8: 'notes' }

// ---------- state ----------
const paid = ref(false)
const orderNo = ref(0)
const snapshot = ref([]) // copy of the basket kept on screen after paying
const giftWrap = ref(false)
const promo = ref('')
const promoApplied = ref(false)
const promoMsg = ref('')

// While paying we show the saved copy, because the real basket gets cleared
const lines = computed(() => (paid.value ? snapshot.value : cart.items))

const itemCount = computed(() => lines.value.reduce((sum, i) => sum + i.qty, 0))
const subtotal = computed(() => lines.value.reduce((sum, i) => sum + i.price * i.qty, 0))
const discount = computed(() => (promoApplied.value ? subtotal.value * PROMO.rate : 0))
const shipping = computed(() => (subtotal.value === 0 || subtotal.value >= FREE_SHIPPING ? 0 : SHIPPING))
const total = computed(() => subtotal.value - discount.value + shipping.value)
const toFree = computed(() => Math.max(0, FREE_SHIPPING - subtotal.value))
const progress = computed(() => Math.min(100, (subtotal.value / FREE_SHIPPING) * 100))

const fmt = (n) => n.toFixed(2)
const today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })

// Featured books suggested on the empty page
const suggestions = books.filter((b) => b.featured).slice(0, 3)

// ---------- thumbnails ----------
const bookOf = (item) => (item.type === 'book' ? getBookById(item.id) : null)

function artOf(item) {
  if (item.type !== 'stationery') return null
  const product = stationery.find((s) => s.id === item.id)
  if (!product) return null
  const color = product.colors.find((c) => c.name === item.variant) ?? product.colors[0]
  return { kind: kindById[item.id], hex: color.hex }
}

// ---------- promo code ----------
function applyPromo() {
  if (promo.value.trim().toUpperCase() === PROMO.code) {
    promoApplied.value = true
    promoMsg.value = '10% off. Lovely.'
  } else {
    promoApplied.value = false
    promoMsg.value = 'That code isn’t in any of our books.'
  }
}

// ---------- receipt zigzag edges ----------
// Builds a polygon with little teeth along the top and bottom edges
const zigzag = (() => {
  const teeth = 44
  const step = 100 / teeth
  const top = []
  const bottom = []
  for (let i = 0; i <= teeth; i++) {
    top.push(`${(i * step).toFixed(3)}% ${i % 2 ? '0px' : '10px'}`)
    bottom.push(`${(100 - i * step).toFixed(3)}% ${i % 2 ? 'calc(100% - 10px)' : '100%'}`)
  }
  return `polygon(${[...top, ...bottom].join(', ')})`
})()

// ---------- checkout ----------
const confettiColors = ['#b5452b', '#c8963e', '#6b7f5e', '#1f2a44', '#7a6fa3']

function burst() {
  gsap.fromTo(
    '.confetti',
    { x: 0, y: 0, scale: 0, opacity: 1 },
    {
      x: () => gsap.utils.random(-280, 280),
      y: () => gsap.utils.random(-280, 140),
      rotation: () => gsap.utils.random(-360, 360),
      scale: () => gsap.utils.random(0.6, 1.4),
      opacity: 0,
      duration: 1.5,
      ease: 'power2.out',
      stagger: 0.01,
    },
  )
}

async function checkout() {
  if (!lines.value.length || paid.value) return

  snapshot.value = cart.items.map((item) => ({ ...item })) // keep a copy
  orderNo.value = 1000 + Math.floor(Math.random() * 9000)
  paid.value = true
  cart.clear() // the real basket is now empty (the navbar badge resets)

  await nextTick()

  gsap
    .timeline()
    .fromTo(
      '.paid-stamp',
      { scale: 4, rotation: -40, opacity: 0 },
      { scale: 1, rotation: -14, opacity: 1, duration: 0.4, ease: 'power4.in' },
    )
    .to(receipt.value, { y: 6, duration: 0.05, yoyo: true, repeat: 3 }) // thud
    .add(burst)
}

// ---------- page animation ----------
let ctx
onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.cart-fade', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.2 })

    // The receipt "prints" from the top down
    if (receipt.value) {
      gsap.fromTo(
        receipt.value,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'power2.out', delay: 0.4, clearProps: 'clipPath' },
      )
    }
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="pb-10 pt-36">
    <header class="mx-auto max-w-3xl px-6 text-center">
      <p class="cart-fade font-hand text-3xl text-accent">{{ paid ? 'Order confirmed' : 'Almost yours' }}</p>
      <h1 class="cart-fade font-display text-6xl font-black leading-none md:text-8xl">
        {{ paid ? 'Thank you' : 'Your basket' }}
      </h1>
    </header>

    <!-- ================= EMPTY BASKET ================= -->
    <section v-if="!lines.length" class="cart-fade mx-auto mt-16 max-w-3xl px-6 text-center">
      <svg viewBox="0 0 200 140" class="mx-auto h-40 w-56" fill="none">
        <path d="M60 60 C60 10, 140 10, 140 60" stroke="#4a2f21" stroke-width="6" stroke-linecap="round" />
        <path d="M30 60 H170 L152 128 H48 Z" fill="#b98b5e" />
        <path
          d="M40 80 H160 M44 96 H156 M47 112 H153 M80 60 L72 128 M100 60 V128 M120 60 L128 128"
          stroke="#8a5a33"
          stroke-width="3"
        />
      </svg>

      <p class="mt-6 font-display text-2xl italic text-ink/70">Nothing in here but a little dust.</p>

      <div class="mt-8 flex flex-wrap justify-center gap-4">
        <RouterLink
          to="/books"
          class="rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
        >
          Browse the library
        </RouterLink>
        <RouterLink
          to="/stationery"
          class="rounded-full border border-ink/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
        >
          See stationery
        </RouterLink>
      </div>

      <p class="mt-20 font-hand text-3xl text-accent">Or start with a favourite</p>
      <div class="mx-auto mt-8 grid max-w-md grid-cols-3 gap-6">
        <RouterLink
          v-for="b in suggestions"
          :key="b.id"
          :to="'/books/' + b.id"
          data-cursor="View"
          class="block transition-transform duration-500 hover:-translate-y-2 hover:rotate-2"
        >
          <BookCover :book="b" />
        </RouterLink>
      </div>
    </section>

    <!-- ================= THE RECEIPT ================= -->
    <section v-else class="mx-auto mt-12 max-w-2xl px-4 sm:px-6">
      <!-- Free-shipping progress -->
      <div class="cart-fade mb-10 text-center">
        <p class="text-sm text-ink/70">
          <template v-if="paid">Your parcel will be wrapped by hand today.</template>
          <template v-else-if="toFree > 0">
            Add <strong class="text-ink">${{ fmt(toFree) }}</strong> more for free shipping
          </template>
          <template v-else>You’ve unlocked free shipping.</template>
        </p>
        <div class="mx-auto mt-3 h-2 max-w-sm overflow-hidden rounded-full bg-ink/10">
          <div
            class="h-full rounded-full bg-accent transition-all duration-700"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
      </div>

      <!-- Receipt paper (outer = shadow, inner = zigzag edges) -->
      <div ref="receipt" class="relative drop-shadow-[0_25px_30px_rgba(0,0,0,0.25)]">
        <div class="bg-cream px-6 py-14 font-mono text-sm text-ink sm:px-10" :style="{ clipPath: zigzag }">
          <!-- Header -->
          <div class="text-center">
            <p class="font-display text-3xl font-black tracking-tight">Inkwell &amp; Co.</p>
            <p class="mt-1 text-xs uppercase tracking-[0.3em] text-ink/50">14 Paper Lane · {{ today }}</p>
            <p v-if="paid" class="mt-1 text-xs text-ink/50">Order #{{ orderNo }}</p>
          </div>

          <div class="my-6 border-t-2 border-dashed border-ink/25"></div>

          <!-- Items -->
          <TransitionGroup name="row" tag="div" class="relative">
            <div v-for="item in lines" :key="item.key" class="flex items-center gap-3 py-3 sm:gap-4">
              <!-- thumbnail -->
              <div class="w-12 shrink-0">
                <BookCover v-if="bookOf(item)" :book="bookOf(item)" />
                <StationeryArt
                  v-else-if="artOf(item)"
                  :kind="artOf(item).kind"
                  :color="artOf(item).hex"
                  class="h-12 w-12"
                />
              </div>

              <!-- name -->
              <div class="min-w-0 flex-1">
                <p class="truncate font-display text-base font-bold">{{ item.name }}</p>
                <p class="text-[11px] uppercase tracking-widest text-ink/50">
                  {{ item.type === 'book' ? 'Book' : 'Stationery' }} · ${{ fmt(item.price) }} each
                </p>
              </div>

              <!-- quantity -->
              <div v-if="!paid" class="flex items-center rounded-full border border-ink/20">
                <button
                  class="h-7 w-7 transition hover:text-accent"
                  aria-label="Fewer"
                  @click="cart.setQty(item.key, item.qty - 1)"
                >
                  −
                </button>
                <span class="w-5 text-center font-bold">{{ item.qty }}</span>
                <button
                  class="h-7 w-7 transition hover:text-accent"
                  aria-label="More"
                  @click="cart.setQty(item.key, item.qty + 1)"
                >
                  +
                </button>
              </div>
              <span v-else class="text-ink/60">× {{ item.qty }}</span>

              <!-- line total -->
              <p class="w-16 text-right font-bold">${{ fmt(item.price * item.qty) }}</p>

              <!-- remove -->
              <button
                v-if="!paid"
                class="text-ink/30 transition hover:text-accent"
                aria-label="Remove"
                @click="cart.remove(item.key)"
              >
                ✕
              </button>
            </div>
          </TransitionGroup>

          <div class="my-6 border-t-2 border-dashed border-ink/25"></div>

          <!-- Gift wrap + promo -->
          <div v-if="!paid" class="space-y-4">
            <label class="flex cursor-pointer items-center gap-3">
              <input v-model="giftWrap" type="checkbox" class="h-4 w-4 accent-accent" />
              Gift wrap everything (free)
            </label>

            <div>
              <div class="flex gap-2">
                <input
                  v-model="promo"
                  type="text"
                  placeholder="PROMO CODE"
                  class="w-full border-b border-ink/30 bg-transparent py-1 uppercase tracking-widest outline-none focus:border-accent"
                  @keyup.enter="applyPromo"
                />
                <button class="uppercase tracking-widest text-accent transition hover:text-ink" @click="applyPromo">
                  Apply
                </button>
              </div>
              <p v-if="promoMsg" class="mt-1 text-xs" :class="promoApplied ? 'text-sage' : 'text-accent'">
                {{ promoMsg }}
              </p>
              <p v-else class="mt-1 text-xs text-ink/40">Try INKWELL10</p>
            </div>

            <div class="border-t-2 border-dashed border-ink/25"></div>
          </div>

          <!-- Totals -->
          <dl class="space-y-2">
            <div class="flex justify-between">
              <dt>Subtotal ({{ itemCount }} {{ itemCount === 1 ? 'item' : 'items' }})</dt>
              <dd>${{ fmt(subtotal) }}</dd>
            </div>
            <div v-if="discount" class="flex justify-between text-sage">
              <dt>Promo {{ PROMO.code }}</dt>
              <dd>−${{ fmt(discount) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt>Shipping</dt>
              <dd>{{ shipping ? '$' + fmt(shipping) : 'Free' }}</dd>
            </div>
            <div v-if="giftWrap" class="flex justify-between">
              <dt>Gift wrapping</dt>
              <dd>Free</dd>
            </div>
            <div class="flex justify-between border-t border-ink/20 pt-3 font-display text-2xl font-black">
              <dt>Total</dt>
              <dd>${{ fmt(total) }}</dd>
            </div>
          </dl>

          <!-- Barcode -->
          <div
            class="mx-auto mt-10 h-10 w-48"
            style="background-image: repeating-linear-gradient(90deg, #1c1917 0 2px, transparent 2px 4px, #1c1917 4px 5px, transparent 5px 9px)"
          ></div>
          <p class="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-ink/40">
            Thank you for reading
          </p>
        </div>

        <!-- PAID stamp + confetti (only after checkout) -->
        <template v-if="paid">
          <div class="pointer-events-none absolute left-1/2 top-1/3">
            <span
              v-for="n in 30"
              :key="n"
              class="confetti absolute h-2.5 w-2.5 rounded-sm opacity-0"
              :style="{ backgroundColor: confettiColors[n % confettiColors.length] }"
            ></span>
          </div>
          <div
            class="paid-stamp pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 border-4 border-accent px-8 py-2 font-display text-6xl font-black uppercase tracking-widest text-accent opacity-0 mix-blend-multiply"
          >
            Paid
          </div>
        </template>
      </div>

      <!-- Actions -->
      <div class="mt-12 text-center">
        <template v-if="!paid">
          <button
            data-cursor="Pay"
            class="rounded-full bg-ink px-12 py-5 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
            @click="checkout"
          >
            Check out · ${{ fmt(total) }}
          </button>
          <p class="mt-4">
            <button class="ink-link text-xs uppercase tracking-[0.2em] text-ink/50" @click="cart.clear()">
              Empty the basket
            </button>
          </p>
        </template>

        <template v-else>
          <p class="font-hand text-3xl text-accent">Order #{{ orderNo }} is being wrapped</p>
          <RouterLink
            to="/books"
            class="mt-6 inline-block rounded-full border border-ink/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
          >
            Keep browsing
          </RouterLink>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Rows slide away when removed, and neighbours glide up */
.row-enter-active,
.row-leave-active {
  transition: all 0.4s ease;
}
.row-enter-from,
.row-leave-to {
  opacity: 0;
  transform: translateX(40px);
}
.row-leave-active {
  position: absolute;
  left: 0;
  right: 0;
}
.row-move {
  transition: transform 0.4s ease;
}
</style>