<script setup>
import { computed } from 'vue'
import { genres } from '@/data/books'

// "props" = data a parent component passes in: <BookCover :book="someBook" />
const props = defineProps({
  book: { type: Object, required: true },
})

const genreLabel = computed(() => genres.find((g) => g.id === props.book.genre)?.label)
</script>

<template>
  <!-- [container-type:inline-size] lets text size itself from the cover's WIDTH
       using "cqw" units, so one cover looks right at any size. -->
  <div
    class="relative aspect-[2/3] w-full overflow-hidden rounded-l-sm rounded-r-lg shadow-[0_30px_45px_-18px_rgba(0,0,0,0.55)] [container-type:inline-size]"
    :style="{ backgroundColor: book.spine.color, color: book.spine.ink }"
  >
    <!-- Spine hinge on the left -->
    <div class="absolute inset-y-0 left-0 w-[5%] bg-black/25"></div>
    <div class="absolute inset-y-0 left-[5%] w-[1.5%] bg-white/15"></div>

    <!-- Decorative inner frame -->
    <div class="absolute bottom-[6%] left-[12%] right-[6%] top-[6%] border border-current opacity-40"></div>

    <!-- Text -->
    <div
      class="absolute bottom-[6%] left-[12%] right-[6%] top-[6%] flex flex-col items-center justify-between px-[7%] py-[8%] text-center"
    >
      <span class="font-hand leading-none opacity-80 [font-size:8cqw]">{{ genreLabel }}</span>

      <div>
        <h3 class="break-words font-display font-black leading-[1.05] [font-size:11cqw]">
          {{ book.title }}
        </h3>
        <div class="mx-auto my-[7%] h-px w-[30%] bg-current opacity-60"></div>
      </div>

      <span class="font-medium uppercase tracking-[0.2em] opacity-80 [font-size:5.5cqw]">
        {{ book.author }}
      </span>
    </div>

    <!-- Glossy light across the cover -->
    <div class="pointer-events-none absolute inset-0 bg-linear-to-br from-white/20 via-transparent to-black/30"></div>
  </div>
</template>