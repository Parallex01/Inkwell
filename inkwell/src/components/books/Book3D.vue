<script setup>
import { computed, watch, ref, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
import BookCover from '@/components/books/BookCover.vue'

const props = defineProps({
  book: { type: Object, required: true },
  open: { type: Boolean, default: false },
})

// Size of the book in pixels (W x H), and its thickness (D) from the page count
const W = 240
const H = 360
const D = computed(() => Math.round(Math.min(64, Math.max(30, 22 + props.book.pages / 12))))

// Page-edge textures (thin cream lines, like stacked paper)
const pagesV = 'repeating-linear-gradient(90deg, #f6eedc 0 2px, #dccfb0 2px 3px)'
const pagesH = 'repeating-linear-gradient(0deg, #f6eedc 0 2px, #dccfb0 2px 3px)'

const spineFont = computed(() => Math.min(D.value * 0.38, 18))

const stage = ref(null)
const floater = ref(null)
const bookEl = ref(null)
const front = ref(null)

let ctx
let ry = -28 // current left/right rotation
let rx = 8 // current up/down tilt
let setRY, setRX
let ready = false // becomes true once the intro spin has finished
let dragging = false
let lastX = 0
let lastY = 0

const clamp = gsap.utils.clamp(-35, 35)
// Avoid spinning the long way round: pick the equivalent angle closest to now
const nearest = (target) => target + 360 * Math.round((ry - target) / 360)

onMounted(() => {
  ctx = gsap.context(() => {
    // The front cover hinges on its LEFT edge and sits on the front face
    gsap.set(front.value, { z: D.value / 2, transformOrigin: 'left center' })
    gsap.set(bookEl.value, { rotationX: rx, rotationY: ry })

    // Intro: the book spins in
    gsap.from(bookEl.value, {
      rotationY: -220,
      y: 120,
      opacity: 0,
      duration: 1.6,
      ease: 'power4.out',
      onComplete: () => {
        setRY = gsap.quickTo(bookEl.value, 'rotationY', { duration: 0.6, ease: 'power3' })
        setRX = gsap.quickTo(bookEl.value, 'rotationX', { duration: 0.6, ease: 'power3' })
        ready = true
      },
    })

    // Gentle floating
    gsap.to(floater.value, { y: -12, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true })
  }, stage.value)
})

onBeforeUnmount(() => ctx?.revert())

// ----- drag to rotate -----
function down(e) {
  if (!ready) return
  dragging = true
  lastX = e.clientX
  lastY = e.clientY
  e.currentTarget.setPointerCapture(e.pointerId)
}

function move(e) {
  if (!dragging) return
  ry += (e.clientX - lastX) * 0.6
  rx = clamp(rx - (e.clientY - lastY) * 0.4)
  lastX = e.clientX
  lastY = e.clientY
  setRY(ry)
  setRX(rx)
}

function up() {
  dragging = false
}

// ----- open / close the cover -----
watch(
  () => props.open,
  (isOpen) => {
    gsap.to(front.value, { rotationY: isOpen ? -158 : 0, duration: 1.3, ease: 'power3.inOut' })
    // slide right a little so the open cover has room on the left
    gsap.to(bookEl.value, { x: isOpen ? W / 4 : 0, duration: 1.3, ease: 'power3.inOut' })

    if (ready) {
      ry = nearest(isOpen ? -12 : -28)
      rx = isOpen ? 4 : 8
      setRY(ry)
      setRX(rx)
    }
  },
)
</script>

<template>
  <div
    ref="stage"
    class="relative touch-none select-none py-12"
    style="perspective: 1600px"
    data-cursor="Drag"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="up"
  >
    <!-- Soft shadow on the "floor" -->
    <div
      class="pointer-events-none absolute bottom-6 left-1/2 h-8 w-56 -translate-x-1/2 rounded-full bg-black/40 blur-xl"
    ></div>

    <div ref="floater" class="mx-auto" :style="{ width: W + 'px', height: H + 'px' }">
      <!-- The book itself: every face below is a flat plane placed in 3D -->
      <div ref="bookEl" class="relative h-full w-full [transform-style:preserve-3d]">
        <!-- BACK COVER -->
        <div
          class="absolute inset-0 rounded-sm"
          :style="{
            backgroundColor: book.spine.color,
            filter: 'brightness(0.7)',
            transform: `translateZ(${-D / 2}px)`,
          }"
        ></div>

        <!-- SPINE (left side) -->
        <div
          class="absolute flex items-center justify-center overflow-hidden"
          :style="{
            width: D + 'px',
            height: H + 'px',
            left: (W - D) / 2 + 'px',
            top: 0,
            backgroundColor: book.spine.color,
            color: book.spine.ink,
            transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
          }"
        >
          <span
            class="rotate-180 whitespace-nowrap font-display font-bold [writing-mode:vertical-rl]"
            :style="{ fontSize: spineFont + 'px' }"
          >
            {{ book.title }}
          </span>
        </div>

        <!-- PAGES: right edge -->
        <div
          class="absolute"
          :style="{
            width: D - 4 + 'px',
            height: H - 8 + 'px',
            left: (W - (D - 4)) / 2 + 'px',
            top: '4px',
            background: pagesV,
            transform: `rotateY(90deg) translateZ(${W / 2 - 3}px)`,
          }"
        ></div>

        <!-- PAGES: top edge -->
        <div
          class="absolute"
          :style="{
            width: W - 8 + 'px',
            height: D - 4 + 'px',
            left: '4px',
            top: (H - (D - 4)) / 2 + 'px',
            background: pagesH,
            transform: `rotateX(90deg) translateZ(${H / 2 - 3}px)`,
          }"
        ></div>

        <!-- PAGES: bottom edge -->
        <div
          class="absolute"
          :style="{
            width: W - 8 + 'px',
            height: D - 4 + 'px',
            left: '4px',
            top: (H - (D - 4)) / 2 + 'px',
            background: pagesH,
            transform: `rotateX(-90deg) translateZ(${H / 2 - 3}px)`,
          }"
        ></div>

        <!-- FIRST PAGE: revealed when the cover opens -->
        <div
          class="absolute overflow-hidden bg-[#f6eedc] p-5 text-ink"
          :style="{ inset: '4px 3px', transform: `translateZ(${D / 2 - 2}px)` }"
        >
          <p class="font-hand text-2xl text-accent">A little taste…</p>
          <p class="mt-3 font-display text-sm italic leading-relaxed text-ink/80">
            {{ book.description }}
          </p>
          <p class="mt-5 text-[10px] uppercase tracking-[0.25em] text-ink/50">{{ book.author }}</p>
          <span class="mt-4 block h-px w-10 bg-accent"></span>
        </div>

        <!-- FRONT COVER: hinged on the left; has an outside AND an inside face -->
        <div ref="front" class="absolute inset-0 [transform-style:preserve-3d]">
          <!-- outside -->
          <div class="absolute inset-0 [backface-visibility:hidden]">
            <BookCover :book="book" />
          </div>

          <!-- inside: a bookplate -->
          <div
            class="absolute inset-0 bg-[#efe3c8] p-4 [backface-visibility:hidden]"
            style="transform: rotateY(180deg)"
          >
            <div class="flex h-full w-full flex-col items-center justify-center border border-ink/30 text-center">
              <p class="font-display text-3xl italic">Ex Libris</p>
              <span class="my-3 h-px w-12 bg-accent"></span>
              <p class="font-hand text-xl text-ink/70">This book belongs to</p>
              <span class="mt-3 h-px w-32 bg-ink/40"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>