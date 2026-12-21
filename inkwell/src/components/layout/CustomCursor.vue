<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import gsap from 'gsap'

const enabled = ref(false) // only on devices with a real mouse
const ring = ref(null)
const dot = ref(null)
const label = ref('') // text shown inside the ring (from data-cursor="...")

let dotX, dotY, ringX, ringY
let shown = false

function onMove(e) {
  if (!shown) {
    shown = true
    gsap.to([ring.value, dot.value], { opacity: 1, duration: 0.3 })
  }
  dotX(e.clientX)
  dotY(e.clientY)
  ringX(e.clientX)
  ringY(e.clientY)
}

function reset() {
  label.value = ''
  gsap.to(ring.value, { width: 40, height: 40, duration: 0.3, ease: 'power3.out' })
  gsap.to(dot.value, { scale: 1, duration: 0.3 })
}

function onOver(e) {
  const labelled = e.target.closest?.('[data-cursor]')
  const interactive = e.target.closest?.('a, button, input, textarea, select, label')

  if (labelled) {
    label.value = labelled.dataset.cursor
    gsap.to(ring.value, { width: 92, height: 92, duration: 0.4, ease: 'power3.out' })
    gsap.to(dot.value, { scale: 0, duration: 0.2 })
  } else if (interactive) {
    label.value = ''
    gsap.to(ring.value, { width: 64, height: 64, duration: 0.3, ease: 'power3.out' })
    gsap.to(dot.value, { scale: 0.5, duration: 0.2 })
  } else {
    reset()
  }
}

const onDown = () => gsap.to(ring.value, { scale: 0.85, duration: 0.15 })
const onUp = () => gsap.to(ring.value, { scale: 1, duration: 0.3, ease: 'back.out(3)' })

onMounted(async () => {
  enabled.value = window.matchMedia('(pointer: fine)').matches
  if (!enabled.value) return

  await nextTick() // wait until the cursor elements exist in the page
  document.documentElement.classList.add('custom-cursor')

  gsap.set([ring.value, dot.value], { xPercent: -50, yPercent: -50, opacity: 0 })

  // quickTo = a very fast way to follow the mouse smoothly
  dotX = gsap.quickTo(dot.value, 'x', { duration: 0.1, ease: 'power3' })
  dotY = gsap.quickTo(dot.value, 'y', { duration: 0.1, ease: 'power3' })
  ringX = gsap.quickTo(ring.value, 'x', { duration: 0.5, ease: 'power3' })
  ringY = gsap.quickTo(ring.value, 'y', { duration: 0.5, ease: 'power3' })

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseover', onOver)
  window.addEventListener('mousedown', onDown)
  window.addEventListener('mouseup', onUp)
})

onBeforeUnmount(() => {
  document.documentElement.classList.remove('custom-cursor')
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mouseover', onOver)
  window.removeEventListener('mousedown', onDown)
  window.removeEventListener('mouseup', onUp)
})
</script>

<template>
  <template v-if="enabled">
    <!-- Ring (follows slowly) -->
    <div
      ref="ring"
      class="pointer-events-none fixed left-0 top-0 z-[100] grid h-10 w-10 place-items-center rounded-full border-2"
      :class="label ? 'border-accent bg-accent text-cream' : 'border-white mix-blend-difference'"
    >
      <span v-if="label" class="text-[11px] font-semibold uppercase tracking-widest">
        {{ label }}
      </span>
    </div>

    <!-- Dot (follows instantly) -->
    <div
      ref="dot"
      class="pointer-events-none fixed left-0 top-0 z-[100] h-2 w-2 rounded-full bg-white mix-blend-difference"
    ></div>
  </template>
</template>