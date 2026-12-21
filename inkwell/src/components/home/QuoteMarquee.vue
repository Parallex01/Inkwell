<script setup>
const phrases = [
  'Read slowly',
  'Write boldly',
  'Fold the corner',
  'Underline everything',
  'Lose yourself in chapter one',
  'Keep a pen close',
]

// Doubled so the loop is seamless: the CSS slides exactly half the track
const loop = [...phrases, ...phrases]
</script>

<template>
  <section class="overflow-hidden bg-ink py-7 text-cream" aria-hidden="true">
    <div class="marquee-track flex w-max items-center whitespace-nowrap">
      <template v-for="(phrase, i) in loop" :key="i">
        <span class="mr-10 font-display text-5xl italic md:text-7xl">{{ phrase }}</span>
        <span class="mr-10 text-3xl text-gold">✦</span>
      </template>
    </div>
  </section>
</template>