<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getBookById } from '@/data/books'

gsap.registerPlugin(ScrollTrigger)

const root = ref(null)
const timelineEl = ref(null)
const statsEl = ref(null)
const signature = ref(null)

// ---------- CONTENT: edit all of this to make it your own ----------
const intro =
  'Inkwell & Co. began in 1994 with one folding table, forty second-hand paperbacks and a stubborn belief that a good book can fix most afternoons.'
const introChars = intro.split('') // one <span> per letter, for the typewriter

const timeline = [
  {
    year: '1994',
    title: 'A single table',
    text: 'One folding table of second-hand paperbacks outside the old train station, and a thermos of tea.',
  },
  {
    year: '2003',
    title: 'The shop on Paper Lane',
    text: 'We moved into 14 Paper Lane and hung a wall of fountain pens in the window.',
  },
  {
    year: '2011',
    title: 'The stationery wall',
    text: 'Notebooks, wax seals and washi tape arrived, and our customers started writing back.',
  },
  {
    year: '2019',
    title: 'The reading room',
    text: 'A back room with armchairs, a kettle and the first of our monthly poetry nights.',
  },
  {
    year: '2024',
    title: 'Online, gently',
    text: 'The shelves went on the web. Every parcel is still wrapped by hand.',
  },
]

const values = [
  { title: 'Read slowly', stamp: 'Approved', text: 'We never rush a recommendation. Ask for a book and we will ask you three questions back.' },
  { title: 'Paper first', stamp: 'Tested', text: 'Every notebook is tried with a real pen before it earns a place on the shelf.' },
  { title: 'All welcome', stamp: 'Welcome', text: 'No dress code, no silence rule, and there is always a kettle on.' },
]

const stats = [
  { to: 32, label: 'Years of ink' },
  { to: 24000, label: 'Books on the shelves' },
  { to: 410, label: 'Kinds of paper' },
  { to: 18000, label: 'Cups of tea poured' },
]

// bookId links each person to their favourite book (ids come from books.js)
const team = [
  { name: 'Edith Ashworth', role: 'Founder & bookbinder', color: '#7a2e2e', bookId: 1, tilt: '-3deg' },
  { name: 'Rohan Mehta', role: 'Stationery curator', color: '#1f4a44', bookId: 3, tilt: '2deg' },
  { name: 'Lucía Ferreira', role: 'Poetry nights host', color: '#3a2f6b', bookId: 6, tilt: '-2deg' },
  { name: 'Tom Becker', role: 'Shop cat’s assistant', color: '#7a4a1f', bookId: 9, tilt: '3deg' },
].map((person) => ({ ...person, book: getBookById(person.bookId) }))

// ---------- ANIMATION ----------
let ctx

onMounted(() => {
  ctx = gsap.context(() => {
    // Hero
    gsap.from('.ab-fade', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.15, delay: 0.2 })

    // Typewriter: reveal letters one at a time, and blink the cursor
    gsap.to('.tw-char', { opacity: 1, duration: 0.01, stagger: 0.022, delay: 1.4 })
    gsap.to('.tw-cursor', { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: 'steps(1)' })

    // Timeline: the red line grows as you scroll (scrub = tied to the scrollbar)
    gsap.fromTo(
      '.tl-line',
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: timelineEl.value, start: 'top 65%', end: 'bottom 65%', scrub: true },
      },
    )

    // Each milestone slides in from alternating sides
    gsap.utils.toArray('.tl-item').forEach((el, i) => {
      gsap.from(el, {
        opacity: 0,
        x: i % 2 ? 60 : -60,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      })
    })

    // The signature is "written" by drawing its stroke
    const path = signature.value
    const length = path.getTotalLength()
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 2.2,
      ease: 'power1.inOut',
      scrollTrigger: { trigger: path, start: 'top 85%' },
    })

    // Library cards
    gsap.from('.val-card', {
      y: 60,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.15,
      scrollTrigger: { trigger: '.val-grid', start: 'top 82%' },
    })

    // Counting numbers
    gsap.utils.toArray('.count').forEach((el) => {
      const counter = { value: 0 }
      gsap.to(counter, {
        value: Number(el.dataset.to),
        duration: 2,
        ease: 'power2.out',
        scrollTrigger: { trigger: statsEl.value, start: 'top 80%' },
        onUpdate: () => {
          el.textContent = Math.round(counter.value).toLocaleString()
        },
      })
    })

    // Polaroids drop onto the string
    gsap.from('.polaroid', {
      y: -50,
      rotation: 12,
      opacity: 0,
      duration: 0.9,
      ease: 'back.out(1.6)',
      stagger: 0.12,
      scrollTrigger: { trigger: '.team-row', start: 'top 82%' },
    })
  }, root.value)

  // Fonts can change heights, so re-measure once they've loaded
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="pb-10 pt-36">
    <!-- ============ HERO: a typed page ============ -->
    <section class="mx-auto max-w-4xl px-6 text-center">
      <p class="ab-fade font-hand text-3xl text-accent">Chapter one</p>
      <h1 class="ab-fade font-display text-6xl font-black leading-none md:text-9xl">
        Ink in <em class="text-accent">our veins</em>
      </h1>

      <!-- Sheet of ruled paper -->
      <div
        class="ab-fade relative mx-auto mt-14 max-w-2xl bg-cream p-8 pl-14 text-left shadow-[0_30px_50px_-20px_rgba(0,0,0,0.4)] md:p-12 md:pl-20"
        style="
          rotate: -1deg;
          background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(74, 47, 33, 0.09) 31px, rgba(74, 47, 33, 0.09) 32px);
        "
      >
        <!-- red margin line + punched holes -->
        <span class="absolute inset-y-0 left-10 w-px bg-accent/30 md:left-14"></span>
        <span class="absolute left-3 top-10 h-3 w-3 rounded-full bg-paper shadow-inner"></span>
        <span class="absolute left-3 top-1/2 h-3 w-3 rounded-full bg-paper shadow-inner"></span>
        <span class="absolute bottom-10 left-3 h-3 w-3 rounded-full bg-paper shadow-inner"></span>

        <p class="whitespace-pre-wrap font-mono text-base leading-8 text-ink/85 md:text-lg md:leading-8">
          <span v-for="(char, i) in introChars" :key="i" class="tw-char opacity-0">{{ char }}</span
          ><span class="tw-cursor ml-0.5 inline-block h-5 w-2 translate-y-1 bg-ink"></span>
        </p>
      </div>
    </section>

    <!-- ============ TIMELINE ============ -->
    <section class="mx-auto mt-44 max-w-5xl px-6">
      <div class="text-center">
        <p class="font-hand text-3xl text-accent">The long way round</p>
        <h2 class="mt-2 font-display text-4xl font-black leading-tight md:text-6xl">
          Thirty-two years, <span class="italic text-accent">one chapter at a time.</span>
        </h2>
      </div>

      <div ref="timelineEl" class="relative mt-24">
        <!-- the line: faint track + red line that grows -->
        <div class="absolute left-4 top-0 h-full w-px bg-ink/10 md:left-1/2"></div>
        <div class="tl-line absolute left-4 top-0 h-full w-0.5 origin-top bg-accent md:left-1/2"></div>

        <div v-for="(item, i) in timeline" :key="item.year" class="relative mb-20 grid md:grid-cols-2">
          <!-- dot on the line -->
          <span
            class="absolute left-4 top-8 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-accent ring-4 ring-paper md:left-1/2"
          ></span>

          <div
            class="tl-item pl-12 md:pl-0"
            :class="i % 2 ? 'md:col-start-2 md:pl-16' : 'md:pr-16 md:text-right'"
          >
            <div class="transition-transform duration-500 hover:-translate-y-1">
              <p class="font-display text-7xl font-black text-transparent [-webkit-text-stroke:1.5px_#b5452b] md:text-8xl">
                {{ item.year }}
              </p>
              <h3 class="mt-1 font-display text-2xl font-bold">{{ item.title }}</h3>
              <p class="mt-2 text-ink/70">{{ item.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ FOUNDER'S LETTER ============ -->
    <section class="mx-auto mt-32 max-w-3xl px-6">
      <div class="relative bg-[#efe3c8] p-10 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.4)] md:p-14" style="rotate: 1deg">
        <p class="font-hand text-3xl text-accent">Dear reader,</p>

        <div class="mt-4 space-y-4 font-display text-xl italic leading-relaxed text-ink/80">
          <p>
            When I opened the first Inkwell, I only wanted a table where strangers could argue happily about books.
          </p>
          <p>
            Thirty-two years later that table has become a shop, a reading room and a wall of pens, but the idea
            hasn’t changed: slow down, pick something up, and leave with a story.
          </p>
          <p>Come in. The kettle is on.</p>
        </div>

        <!-- Signature that draws itself -->
        <svg viewBox="0 0 200 60" class="mt-8 h-14 w-48" fill="none">
          <path
            ref="signature"
            d="M5 42 C 14 6, 26 6, 30 32 S 40 56, 50 30 S 64 4, 74 30 S 90 56, 104 28 C 114 10, 124 42, 140 26 S 166 18, 192 32"
            stroke="#1c1917"
            stroke-width="2.5"
            stroke-linecap="round"
          />
        </svg>
        <p class="font-hand text-xl text-ink/60">Edith Ashworth, founder</p>

        <!-- Wax seal -->
        <span
          class="absolute -bottom-6 right-10 grid h-16 w-16 place-items-center rounded-full bg-accent font-display text-2xl font-black text-cream shadow-lg"
        >
          I
        </span>
      </div>
    </section>

    <!-- ============ VALUES: library cards ============ -->
    <section class="mx-auto mt-40 max-w-6xl px-6">
      <div class="text-center">
        <p class="font-hand text-3xl text-accent">What we stand for</p>
        <h2 class="mt-2 font-display text-4xl font-black md:text-6xl">Three small rules</h2>
      </div>

      <div class="val-grid mt-16 grid gap-8 md:grid-cols-3">
        <div v-for="(v, i) in values" :key="v.title" class="val-card">
          <div
            class="relative h-full rounded-lg border border-ink/15 bg-cream p-7 pb-16 shadow-md transition-all duration-500 hover:-translate-y-2 hover:rotate-1 hover:shadow-xl"
            style="
              background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(74, 47, 33, 0.08) 31px, rgba(74, 47, 33, 0.08) 32px);
            "
          >
            <p class="text-[10px] uppercase tracking-[0.3em] text-ink/40">Inkwell &amp; Co. · Library card</p>
            <p class="mt-6 font-hand text-2xl text-accent">No. 0{{ i + 1 }}</p>
            <h3 class="font-display text-3xl font-black">{{ v.title }}</h3>
            <p class="mt-3 text-ink/70">{{ v.text }}</p>

            <span
              class="absolute bottom-5 right-5 -rotate-12 rounded border-2 border-accent/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-accent/70"
            >
              {{ v.stamp }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ NUMBERS ============ -->
    <section ref="statsEl" class="mt-40 bg-wood-dark py-20 text-cream">
      <div class="mx-auto grid max-w-6xl grid-cols-2 gap-y-12 px-6 text-center md:grid-cols-4">
        <div v-for="s in stats" :key="s.label">
          <p class="font-display text-5xl font-black text-gold md:text-7xl">
            <span class="count" :data-to="s.to">0</span>
          </p>
          <p class="mt-2 text-xs uppercase tracking-[0.25em] text-cream/60">{{ s.label }}</p>
        </div>
      </div>
    </section>

    <!-- ============ TEAM: polaroids on a string ============ -->
    <section class="mx-auto mt-40 max-w-6xl px-6">
      <div class="text-center">
        <p class="font-hand text-3xl text-accent">The people behind the counter</p>
        <h2 class="mt-2 font-display text-4xl font-black md:text-6xl">Say hello</h2>
      </div>

      <div class="team-row relative mt-16 pt-10">
        <!-- the string -->
        <div class="absolute inset-x-0 top-7 h-px bg-ink/30"></div>

        <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="person in team" :key="person.name" class="polaroid">
            <div
              class="relative bg-white p-3 pb-6 shadow-xl transition-all duration-500 hover:[rotate:0deg] hover:-translate-y-2"
              :style="{ rotate: person.tilt }"
            >
              <!-- clothes peg -->
              <span class="absolute -top-4 left-1/2 h-8 w-3 -translate-x-1/2 rounded-sm bg-wood"></span>

              <!-- monogram instead of a photo: swap for an <img> later -->
              <div
                class="grid aspect-square place-items-center"
                :style="{ backgroundColor: person.color }"
              >
                <span class="font-display text-6xl font-black text-cream/90">
                  {{ person.name.split(' ').map((p) => p[0]).join('') }}
                </span>
              </div>

              <p class="mt-4 font-hand text-2xl leading-none">{{ person.name }}</p>
              <p class="mt-1 text-[11px] uppercase tracking-[0.2em] text-ink/50">{{ person.role }}</p>

              <p v-if="person.book" class="mt-3 text-xs text-ink/60">
                Favourite:
                <RouterLink :to="'/books/' + person.book.id" class="ink-link font-semibold text-ink">
                  {{ person.book.title }}
                </RouterLink>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ VISIT ============ -->
    <section class="mx-auto mt-40 max-w-3xl px-6 text-center">
      <p class="font-hand text-3xl text-accent">Come in</p>
      <h2 class="mt-2 font-display text-5xl font-black leading-tight md:text-7xl">
        The kettle is <span class="italic text-accent">always on.</span>
      </h2>
      <p class="mt-6 text-ink/70">14 Paper Lane · Open daily, 9am to 8pm</p>

      <div class="mt-10 flex flex-wrap justify-center gap-4">
        <RouterLink
          to="/contact"
          data-cursor="Hello"
          class="rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent"
        >
          Get in touch
        </RouterLink>
        <RouterLink
          to="/books"
          class="rounded-full border border-ink/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
        >
          Browse the library
        </RouterLink>
      </div>
    </section>
  </div>
</template>