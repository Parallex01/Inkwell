<script setup>
import { useRouter } from 'vue-router'
import { books } from '@/data/books'
import HeroBooks from '@/components/home/HeroBooks.vue'
import QuoteMarquee from '@/components/home/QuoteMarquee.vue'
import MoodPicker from '@/components/home/MoodPicker.vue'
import ShelfScroll from '@/components/home/ShelfScroll.vue'

const router = useRouter()

// Jump to a random book's page
function surprise() {
  const book = books[Math.floor(Math.random() * books.length)]
  router.push('/books/' + book.id)
}
</script>

<template>
  <div>
    <HeroBooks />
    <QuoteMarquee />
    <MoodPicker />
    <ShelfScroll />

    <section class="mx-auto max-w-4xl px-6 py-40 text-center">
      <p class="font-hand text-3xl text-accent">Can't decide?</p>
      <h2 class="mt-2 font-display text-5xl font-black leading-[1.02] md:text-7xl">
        Let the shelf <span class="italic text-accent">choose for you.</span>
      </h2>
      <button
        data-cursor="Roll"
        class="mt-12 rounded-full bg-ink px-10 py-5 text-sm font-medium uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
        @click="surprise"
      >
        Surprise me 
      </button>
    </section>
  </div>
</template>