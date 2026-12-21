<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { scrollToTop } from '@/composables/useSmoothScroll'

const email = ref('')
const subscribed = ref(false)
const year = new Date().getFullYear()

function subscribe() {
  if (!email.value) return
  subscribed.value = true // later this could call a real API
  email.value = ''
}
</script>

<template>
  <footer class="relative mt-32 overflow-hidden bg-wood-dark text-cream">
    <div class="mx-auto max-w-7xl px-6 pt-24">
      <!-- Newsletter -->
      <div class="grid gap-10 md:grid-cols-2 md:items-end">
        <div>
          <p class="font-hand text-3xl text-gold">Dear reader,</p>
          <h2 class="mt-2 font-display text-5xl font-black leading-[1.05] md:text-7xl">
            Letters from <span class="italic text-gold">the shop</span>, once a month.
          </h2>
        </div>

        <form class="flex gap-2 border-b border-cream/30 pb-2" @submit.prevent="subscribe">
          <input
            v-model="email"
            type="email"
            required
            placeholder="your@email.com"
            class="w-full bg-transparent py-2 text-lg outline-none placeholder:text-cream/40"
          />
          <button class="shrink-0 text-sm font-medium uppercase tracking-[0.2em] text-gold transition hover:text-cream">
            {{ subscribed ? 'Thank you ✓' : 'Subscribe →' }}
          </button>
        </form>
      </div>

      <!-- Link columns -->
      <div class="mt-24 grid gap-10 border-t border-cream/10 pt-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <h3 class="font-hand text-2xl text-gold">Explore</h3>
          <ul class="mt-4 space-y-2 text-cream/70">
            <li><RouterLink to="/books" class="ink-link">The Library</RouterLink></li>
            <li><RouterLink to="/stationery" class="ink-link">Stationery</RouterLink></li>
            <li><RouterLink to="/about" class="ink-link">Our Story</RouterLink></li>
            <li><RouterLink to="/contact" class="ink-link">Contact</RouterLink></li>
          </ul>
        </div>

        <div>
          <h3 class="font-hand text-2xl text-gold">Visit</h3>
          <p class="mt-4 leading-relaxed text-cream/70">
            14 Paper Lane<br />
            Old Town, Your City<br />
            hello@inkwell.co
          </p>
        </div>

        <div>
          <h3 class="font-hand text-2xl text-gold">Hours</h3>
          <ul class="mt-4 space-y-1 text-cream/70">
            <li class="flex justify-between gap-6"><span>Mon – Fri</span><span>9am – 8pm</span></li>
            <li class="flex justify-between gap-6"><span>Saturday</span><span>10am – 9pm</span></li>
            <li class="flex justify-between gap-6"><span>Sunday</span><span>11am – 6pm</span></li>
          </ul>
        </div>

        <div>
          <h3 class="font-hand text-2xl text-gold">Follow</h3>
          <ul class="mt-4 space-y-2 text-cream/70">
            <li><a href="#" class="ink-link">Instagram</a></li>
            <li><a href="#" class="ink-link">Pinterest</a></li>
            <li><a href="#" class="ink-link">Goodreads</a></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Giant wordmark -->
    <p
      class="pointer-events-none mt-16 select-none whitespace-nowrap text-center font-display text-[24vw] font-black leading-[0.8] text-cream/[0.07]"
    >
      Inkwell
    </p>

    <!-- Bottom bar -->
    <div class="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-6 text-sm text-cream/50">
      <span>© {{ year }} Inkwell &amp; Co. All rights reserved.</span>
      <button class="ink-link uppercase tracking-[0.2em]" @click="scrollToTop(false)">
        Back to top ↑
      </button>
    </div>
  </footer>
</template>