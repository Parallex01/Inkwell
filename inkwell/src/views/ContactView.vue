<script setup>
import { ref, reactive, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'

const root = ref(null)
const card = ref(null) // the letter form
const envWrap = ref(null) // the whole envelope
const miniLetter = ref(null) // small folded letter that slides in
const flap = ref(null)
const seal = ref(null)
const pin = ref(null) // map pin

// ---------- content ----------
const topics = [
  { id: 'hello', label: 'Just saying hi' },
  { id: 'order', label: 'An order' },
  { id: 'advice', label: 'Book advice' },
  { id: 'events', label: 'Events' },
]

const faqs = [
  {
    q: 'How long does delivery take?',
    a: 'Most parcels leave within a day and arrive in 2 to 3 days. Orders over $30 ship free.',
  },
  {
    q: 'Can you gift wrap?',
    a: 'Always, and it is free. Add a note in your message and we will write it out by hand.',
  },
  {
    q: 'Can I reserve a book?',
    a: 'Yes. Write to us with the title and we will hold it behind the counter for a week.',
  },
  {
    q: 'Do you host events?',
    a: 'Poetry nights on the first Friday of the month, and a book swap every other Sunday.',
  },
]

// ---------- form state ----------
const form = reactive({ name: '', email: '', topic: 'hello', message: '' })
const errors = reactive({ name: '', email: '', message: '' })
const status = ref('idle') // 'idle' | 'sending' | 'sent'
const sentName = ref('')
const openFaq = ref(0)

function validate() {
  errors.name = form.name.trim() ? '' : 'Please sign your name'
  errors.email = /^\S+@\S+\.\S+$/.test(form.email) ? '' : 'That email looks a little off'
  errors.message = form.message.trim().length >= 10 ? '' : 'Tell us a little more (10+ characters)'
  return !errors.name && !errors.email && !errors.message
}

// ---------- envelope animation ----------
// Put every envelope part back to its starting pose
function resetEnvelope() {
  gsap.set(envWrap.value, { autoAlpha: 0, x: 0, y: 60, rotation: 0, scale: 0.9 })
  gsap.set(miniLetter.value, { y: 0 })
  gsap.set(flap.value, { rotationX: 180, zIndex: 1 }) // open
  gsap.set(seal.value, { scale: 0 })
}

function send() {
  if (status.value !== 'idle') return

  // Invalid? Shake the letter and show the hand-written errors
  if (!validate()) {
    gsap.fromTo(card.value, { x: -10 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.2)' })
    return
  }

  status.value = 'sending'
  sentName.value = form.name.trim()

  // >>> A REAL SEND GOES HERE. For example with Formspree (free):
  // await fetch('https://formspree.io/f/YOUR_ID', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  //   body: JSON.stringify({ ...form }),
  // })
  // (make send() async if you do this)

  const tl = gsap.timeline({
    onComplete: () => {
      status.value = 'sent'
      nextTick(() => {
        gsap.from('.ct-thanks > *', { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out', stagger: 0.12 })
      })
    },
  })

  tl
    // 1. the form fades away
    .to(card.value, { opacity: 0, scale: 0.92, y: -20, duration: 0.5, ease: 'power2.in' })
    // 2. the envelope appears
    .to(envWrap.value, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' })
    // 3. the folded letter slides down behind the envelope's front
    .to(miniLetter.value, { y: 135, duration: 0.9, ease: 'power2.inOut' }, '+=0.2')
    // 4. the flap closes (flip to edge-on, bring it to the front, finish closing)
    .to(flap.value, { rotationX: 90, duration: 0.25, ease: 'power1.in' })
    .set(flap.value, { zIndex: 4 })
    .to(flap.value, { rotationX: 0, duration: 0.3, ease: 'power1.out' })
    // 5. the wax seal stamps down
    .to(seal.value, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' })
    // 6. off it goes
    .to(
      envWrap.value,
      { x: 700, y: -500, rotation: 18, autoAlpha: 0, duration: 1, ease: 'power2.in' },
      '+=0.5',
    )
}

async function writeAnother() {
  form.name = ''
  form.email = ''
  form.message = ''
  form.topic = 'hello'
  status.value = 'idle'
  await nextTick() // wait for the new form to exist
  resetEnvelope()
  gsap.from(card.value, { opacity: 0, y: 30, duration: 0.6, ease: 'power3.out' })
}

// ---------- page animation ----------
let ctx
onMounted(() => {
  ctx = gsap.context(() => {
    gsap.from('.ct-fade', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.2 })

    // map pin bounces
    gsap.to(pin.value, { y: -8, duration: 0.6, ease: 'power1.inOut', repeat: -1, yoyo: true })
  }, root.value)

  resetEnvelope()
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="pb-10 pt-36">
    <!-- Title -->
    <header class="mx-auto max-w-4xl px-6 text-center">
      <p class="ct-fade font-hand text-3xl text-accent">Write to us</p>
      <h1 class="ct-fade font-display text-7xl font-black leading-none md:text-[9rem]">
        Say <em class="text-accent">hello</em>
      </h1>
      <p class="ct-fade mx-auto mt-6 max-w-md text-ink/70">
        Questions, recommendations, or just a good sentence you read today. Every letter gets a human reply.
      </p>
    </header>

    <div class="mx-auto mt-16 grid max-w-7xl gap-12 px-6 lg:grid-cols-[1.4fr_1fr]">
      <!-- ============ LEFT: the letter / envelope stage ============ -->
      <div class="ct-fade relative min-h-[640px]">
        <!-- THE LETTER FORM -->
        <form
          v-if="status !== 'sent'"
          ref="card"
          novalidate
          class="relative bg-cream p-8 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.4)] md:p-12"
          style="
            background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 39px, rgba(74, 47, 33, 0.06) 39px, rgba(74, 47, 33, 0.06) 40px);
          "
          @submit.prevent="send"
        >
          <!-- postage stamp -->
          <div
            class="absolute right-6 top-6 grid h-20 w-16 rotate-3 place-items-center border-4 border-dotted border-accent/50 text-accent/70"
          >
            <svg class="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C12 2 5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z" />
            </svg>
          </div>

          <p class="font-hand text-4xl text-accent">Dear Inkwell,</p>

          <div class="mt-6 grid gap-6 sm:grid-cols-2 sm:pr-20">
            <label class="block">
              <span class="text-[10px] uppercase tracking-[0.3em] text-ink/50">Your name</span>
              <input
                v-model="form.name"
                type="text"
                autocomplete="name"
                placeholder="Ada L."
                class="mt-1 w-full border-b border-ink/25 bg-transparent py-2 font-hand text-3xl outline-none transition focus:border-accent"
              />
              <span v-if="errors.name" class="font-hand text-xl text-accent">{{ errors.name }}</span>
            </label>

            <label class="block">
              <span class="text-[10px] uppercase tracking-[0.3em] text-ink/50">Your email</span>
              <input
                v-model="form.email"
                type="email"
                autocomplete="email"
                placeholder="ada@example.com"
                class="mt-1 w-full border-b border-ink/25 bg-transparent py-2 font-hand text-3xl outline-none transition focus:border-accent"
              />
              <span v-if="errors.email" class="font-hand text-xl text-accent">{{ errors.email }}</span>
            </label>
          </div>

          <!-- Topic chips -->
          <div class="mt-8">
            <span class="text-[10px] uppercase tracking-[0.3em] text-ink/50">What is it about?</span>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                v-for="t in topics"
                :key="t.id"
                type="button"
                class="rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-300"
                :class="
                  form.topic === t.id
                    ? '-rotate-2 border-ink bg-ink text-cream'
                    : 'border-ink/25 hover:border-ink hover:bg-gold/30'
                "
                @click="form.topic = t.id"
              >
                {{ t.label }}
              </button>
            </div>
          </div>

          <!-- Message -->
          <label class="mt-8 block">
            <span class="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-ink/50">
              Your letter
              <span>{{ form.message.length }} / 500</span>
            </span>
            <textarea
              v-model="form.message"
              rows="5"
              maxlength="500"
              placeholder="Write here…"
              class="mt-1 w-full resize-none bg-transparent font-hand text-3xl leading-[40px] outline-none"
              style="
                background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 39px, rgba(74, 47, 33, 0.2) 39px, rgba(74, 47, 33, 0.2) 40px);
                background-attachment: local;
              "
            ></textarea>
            <span v-if="errors.message" class="font-hand text-xl text-accent">{{ errors.message }}</span>
          </label>

          <!-- Signature + send -->
          <div class="mt-8 flex flex-wrap items-end justify-between gap-6">
            <p class="font-hand text-2xl text-ink/60">
              Yours,
              <span class="text-3xl text-ink">{{ form.name || '…' }}</span>
            </p>

            <button
              type="submit"
              :disabled="status === 'sending'"
              data-cursor="Send"
              class="rounded-full bg-ink px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-accent disabled:opacity-50"
            >
              Seal &amp; send ✉
            </button>
          </div>
        </form>

        <!-- THE ENVELOPE (hidden until you send) -->
        <div ref="envWrap" class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div class="relative h-[210px] w-[320px]" style="perspective: 900px">
            <!-- back of envelope -->
            <div class="absolute inset-0 rounded-md bg-[#cdb88c] shadow-2xl" style="z-index: 0"></div>

            <!-- the folded letter -->
            <div
              ref="miniLetter"
              class="absolute left-6 right-6 top-[-50px] h-[120px] rounded-sm bg-cream p-3 shadow"
              style="z-index: 2"
            >
              <p class="font-hand text-xl text-accent">Dear Inkwell,</p>
              <span class="mt-2 block h-px bg-ink/20"></span>
              <span class="mt-3 block h-px bg-ink/20"></span>
              <span class="mt-3 block h-px w-2/3 bg-ink/20"></span>
            </div>

            <!-- front pocket -->
            <div class="absolute inset-x-0 bottom-0 top-[38%] rounded-b-md bg-[#d9c7a0]" style="z-index: 3">
              <svg class="absolute inset-0 h-full w-full" viewBox="0 0 320 130" preserveAspectRatio="none" fill="none">
                <path d="M0 130 L160 30 L320 130" stroke="#b79f70" stroke-width="1.5" />
              </svg>
              <p class="absolute bottom-4 left-0 right-0 text-center font-hand text-2xl text-wood">
                To Inkwell &amp; Co.
              </p>
            </div>

            <!-- flap -->
            <div
              ref="flap"
              class="absolute inset-x-0 top-0 h-[55%] origin-top bg-[#c2ab7e]"
              style="clip-path: polygon(0 0, 100% 0, 50% 100%)"
            ></div>

            <!-- wax seal -->
            <div
              ref="seal"
              class="absolute left-1/2 top-[55%] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent font-display text-2xl font-black text-cream shadow-lg"
              style="z-index: 5"
            >
              I
            </div>
          </div>
        </div>

        <!-- THANK YOU -->
        <div v-if="status === 'sent'" class="ct-thanks flex flex-col items-center py-24 text-center">
          <p class="font-hand text-3xl text-accent">Your letter is on its way</p>
          <h2 class="mt-2 font-display text-5xl font-black leading-tight md:text-6xl">
            Thank you, <span class="italic text-accent">{{ sentName }}.</span>
          </h2>
          <p class="mt-6 max-w-sm text-ink/70">We read every letter and reply within two days. Put the kettle on.</p>
          <button
            class="mt-10 rounded-full border border-ink/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-cream"
            @click="writeAnother"
          >
            Write another letter
          </button>
        </div>
      </div>

      <!-- ============ RIGHT: where to find us ============ -->
      <aside class="ct-fade space-y-8">
        <!-- Illustrated map -->
        <div class="overflow-hidden rounded-2xl border border-ink/15 shadow-lg">
          <svg viewBox="0 0 300 200" class="block w-full">
            <rect width="300" height="200" fill="#e8dfc9" />
            <!-- park + river -->
            <rect x="190" y="20" width="80" height="60" rx="10" fill="#b9c9a3" />
            <path
              d="M-10 150 C 60 120, 120 190, 200 150 S 280 130, 320 160"
              stroke="#a9c4cf"
              stroke-width="18"
              fill="none"
            />
            <!-- roads -->
            <path d="M0 90 H300" stroke="#fbf7f0" stroke-width="10" />
            <path d="M110 0 V200" stroke="#fbf7f0" stroke-width="10" />
            <path d="M0 40 L300 112" stroke="#fbf7f0" stroke-width="6" />
            <text x="16" y="93" font-size="8" fill="#8a7a5a" letter-spacing="2">PAPER LANE</text>
            <text x="206" y="55" font-size="7" fill="#6d8259" letter-spacing="1">OLD PARK</text>

            <!-- pin -->
            <ellipse cx="110" cy="90" rx="7" ry="2.5" fill="#000" opacity="0.2" />
            <g transform="translate(110 88)">
              <g ref="pin">
                <path d="M0 0 C -12 -16 -14 -30 0 -36 C 14 -30 12 -16 0 0 Z" fill="#b5452b" />
                <circle cx="0" cy="-24" r="4.5" fill="#fbf7f0" />
              </g>
            </g>
          </svg>
          <div class="bg-cream px-6 py-4">
            <p class="font-hand text-2xl text-accent">14 Paper Lane</p>
            <p class="text-sm text-ink/60">Old Town, Your City</p>
          </div>
        </div>

        <!-- Details -->
        <div class="rounded-2xl border border-ink/15 bg-cream/60 p-6">
          <h3 class="font-hand text-3xl text-accent">Opening hours</h3>
          <ul class="mt-3 space-y-1 text-ink/70">
            <li class="flex justify-between"><span>Mon – Fri</span><span>9am – 8pm</span></li>
            <li class="flex justify-between"><span>Saturday</span><span>10am – 9pm</span></li>
            <li class="flex justify-between"><span>Sunday</span><span>11am – 6pm</span></li>
          </ul>
          <div class="mt-5 space-y-1 border-t border-ink/10 pt-5 text-ink/70">
            <p><span class="text-ink/40">Write</span> &nbsp; hello@inkwell.co</p>
            <p><span class="text-ink/40">Call</span> &nbsp; +00 000 000 0000</p>
          </div>
        </div>
      </aside>
    </div>

    <!-- ============ FAQ: index cards ============ -->
    <section class="mx-auto mt-32 max-w-3xl px-6">
      <div class="text-center">
        <p class="font-hand text-3xl text-accent">Before you write</p>
        <h2 class="mt-2 font-display text-4xl font-black md:text-5xl">Quick questions</h2>
      </div>

      <div class="mt-12 space-y-4">
        <div
          v-for="(f, i) in faqs"
          :key="f.q"
          class="rounded-lg border border-ink/15 bg-cream shadow-sm"
          style="
            background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(74, 47, 33, 0.06) 31px, rgba(74, 47, 33, 0.06) 32px);
          "
        >
          <button
            class="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
            @click="openFaq = openFaq === i ? -1 : i"
          >
            <span class="font-display text-xl font-bold">{{ f.q }}</span>
            <span
              class="text-2xl text-accent transition-transform duration-300"
              :class="openFaq === i ? 'rotate-45' : ''"
            >
              +
            </span>
          </button>

          <!-- grid-rows 0fr → 1fr animates the height without any JavaScript measuring -->
          <div
            class="grid transition-[grid-template-rows] duration-500"
            :class="openFaq === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
          >
            <div class="overflow-hidden">
              <p class="px-6 pb-5 text-ink/70">{{ f.a }}</p>
            </div>
          </div>
        </div>
      </div>

      <p class="mt-10 text-center text-ink/60">
        Still curious?
        <RouterLink to="/about" class="ink-link font-semibold text-ink">Read our story</RouterLink>
      </p>
    </section>
  </div>
</template>