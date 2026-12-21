<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { books } from '@/data/books'
import BookCover from '@/components/books/BookCover.vue'

gsap.registerPlugin(ScrollTrigger)

const section = ref(null)
const track = ref(null)
const shelfBooks = books.slice(0, 8)

let ctx

onMounted(() => {
  ctx = gsap.context(() => {
    // How far the track must travel sideways to show its last item
    const getDistance = () => Math.max(0, track.value.scrollWidth - window.innerWidth)

    gsap.to(track.value, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section.value,
        start: 'top top', // when the section hits the top of the screen...
        end: () => '+=' + getDistance(), // ...scroll this far while it's pinned
        pin: true,
        scrub: 0.8, // tie the movement to the scrollbar (with a little smoothing)
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    })
  }, section.value)

  // Fonts can change widths after load, so measure again once they're ready
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section ref="section" class="relative h-screen overflow-hidden bg-wood-dark text-cream">
    <div ref="track" class="relative flex h-full w-max items-end gap-14 pb-[26vh] pl-[8vw] pr-[16vw]">
      <!-- The wooden plank the books stand on -->
      <div
        class="absolute inset-x-0 bottom-[calc(26vh-18px)] h-[18px] bg-linear-to-b from-[#8a5a33] to-[#3a2415] shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
      ></div>

      <!-- Intro -->
      <div class="relative z-10 w-[min(80vw,460px)] shrink-0 self-center">
        <p class="font-hand text-3xl text-gold">Fresh on the shelf</p>
        <h2 class="mt-2 font-display text-5xl font-black leading-[1.02] md:text-7xl">
          This week's <em class="text-gold">favourites</em>
        </h2>
        <p class="mt-6 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-cream/60">
          Keep scrolling <span class="inline-block h-px w-14 bg-gold"></span>
        </p>
      </div>

      <!-- Books -->
      <RouterLink
        v-for="book in shelfBooks"
        :key="book.id"
        :to="'/books/' + book.id"
        data-cursor="Open"
        class="group relative z-10 w-52 shrink-0 md:w-64"
      >
        <div class="origin-bottom transition-transform duration-500 group-hover:-translate-y-4 group-hover:-rotate-2">
          <BookCover :book="book" />
        </div>

        <!-- Info hangs below the plank -->
        <div class="absolute left-0 top-full mt-8 w-full">
          <h3 class="font-display text-xl font-bold leading-tight">{{ book.title }}</h3>
          <p class="mt-1 text-sm text-cream/60">{{ book.author }} · ${{ book.price.toFixed(2) }}</p>
        </div>
      </RouterLink>

      <!-- End of shelf -->
      <RouterLink
        to="/books"
        class="relative z-10 grid h-48 w-48 shrink-0 self-center place-items-center rounded-full border border-gold text-center font-display text-2xl italic text-gold transition hover:bg-gold hover:text-ink"
      >
        See the whole<br />library →
      </RouterLink>
    </div>
  </section>
</template>