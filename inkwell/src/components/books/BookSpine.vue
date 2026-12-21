<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  book: { type: Object, required: true },
  dim: { type: Boolean, default: false }, // true = does not match the search
})

// "emit" lets a child tell its parent that something happened
const emit = defineEmits(['peek'])

// Shrink the title font so long titles still fit along the spine
const fontSize = computed(() => {
  const { w, h } = props.book.spine
  const available = h * 0.62
  const byLength = available / (props.book.title.length * 0.52)
  return Math.max(10, Math.min(w * 0.3, byLength, 20))
})

// "Marian Holt" → "MH"
const initials = computed(() =>
  props.book.author
    .split(' ')
    .map((part) => part[0])
    .join(''),
)
</script>

<template>
  <RouterLink
    :to="'/books/' + book.id"
    data-cursor="Pull"
    class="spine group relative block shrink-0 origin-bottom transition-all duration-500 ease-out"
    :class="dim ? 'opacity-25 saturate-50' : 'hover:-translate-y-5 hover:-rotate-2'"
    :style="{ width: book.spine.w + 'px', height: book.spine.h + 'px' }"
    :aria-label="book.title + ' by ' + book.author"
    @mouseenter="emit('peek', book)"
    @focus="emit('peek', book)"
  >
    <div
      class="absolute inset-0 overflow-hidden rounded-[3px] shadow-[inset_-3px_0_6px_rgba(0,0,0,0.35),inset_2px_0_3px_rgba(255,255,255,0.15),0_6px_12px_rgba(0,0,0,0.5)]"
      :style="{ backgroundColor: book.spine.color, color: book.spine.ink }"
    >
      <!-- decorative bands -->
      <span class="absolute inset-x-0 top-[7%] h-[2px] bg-current opacity-50"></span>
      <span class="absolute inset-x-0 top-[7%] mt-[5px] h-px bg-current opacity-30"></span>
      <span class="absolute inset-x-0 bottom-[17%] h-[2px] bg-current opacity-50"></span>

      <!-- title, reading bottom-to-top like a real spine -->
      <span class="absolute inset-x-0 bottom-[20%] top-[14%] flex items-center justify-center">
        <span
          class="rotate-180 whitespace-nowrap font-display font-bold leading-none [writing-mode:vertical-rl]"
          :style="{ fontSize: fontSize + 'px' }"
        >
          {{ book.title }}
        </span>
      </span>

      <!-- author initials -->
      <span class="absolute inset-x-0 bottom-[6%] text-center font-hand text-lg leading-none opacity-80">
        {{ initials }}
      </span>

      <!-- light across the spine -->
      <span class="pointer-events-none absolute inset-0 bg-linear-to-r from-white/15 via-transparent to-black/30"></span>
    </div>
  </RouterLink>
</template>