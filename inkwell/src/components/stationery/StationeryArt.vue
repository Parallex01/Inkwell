<script setup>
defineProps({
  kind: { type: String, required: true }, // pen, notebook, tin, washi, brush, seal, journal, notes
  color: { type: String, required: true }, // e.g. "#1f2a44"
})
</script>

<template>
  <svg viewBox="0 0 200 200" :style="{ '--c': color }" xmlns="http://www.w3.org/2000/svg">
    <!-- floor shadow for every product -->
    <ellipse cx="100" cy="182" rx="58" ry="7" fill="#000" opacity="0.15" />

    <!-- FOUNTAIN PEN -->
    <g v-if="kind === 'pen'" transform="rotate(-35 100 100)">
      <path d="M14 100 L40 93 L40 107 Z" fill="#d9c7a0" />
      <path d="M14 100 L40 100" stroke="#8a6c3a" stroke-width="1.2" />
      <path d="M38 92 L64 88 L64 112 L38 108 Z" class="c-dark" />
      <rect x="62" y="86" width="64" height="28" rx="6" class="c-main" />
      <rect x="118" y="84" width="62" height="32" rx="16" class="c-dark" />
      <rect x="116" y="84" width="6" height="32" fill="#c8963e" />
      <rect x="132" y="78" width="40" height="6" rx="3" fill="#c8963e" />
      <rect x="68" y="91" width="50" height="4" rx="2" fill="#fff" opacity="0.28" />
    </g>

    <!-- NOTEBOOK -->
    <g v-else-if="kind === 'notebook'">
      <rect x="48" y="28" width="104" height="140" rx="6" class="c-main" />
      <rect x="48" y="28" width="14" height="140" rx="6" class="c-dark" />
      <rect x="124" y="28" width="7" height="140" fill="#1c1917" opacity="0.85" />
      <rect x="70" y="56" width="46" height="36" rx="2" fill="#fbf7f0" />
      <path
        d="M76 68 H108 M76 76 H100 M76 84 H104"
        stroke="#1c1917"
        stroke-opacity="0.5"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path d="M52 166 H150" stroke="#fbf7f0" stroke-width="4" opacity="0.7" />
    </g>

    <!-- PENCIL TIN -->
    <g v-else-if="kind === 'tin'">
      <g
        v-for="(p, i) in [{ x: 72, r: -10 }, { x: 98, r: 2 }, { x: 124, r: 12 }]"
        :key="i"
        :transform="'rotate(' + p.r + ' ' + p.x + ' 90)'"
      >
        <rect :x="p.x - 6" y="26" width="12" height="62" fill="#e8b84a" />
        <path :d="'M' + (p.x - 6) + ' 26 L' + p.x + ' 8 L' + (p.x + 6) + ' 26 Z'" fill="#e8d3a8" />
        <path :d="'M' + (p.x - 2) + ' 15 L' + p.x + ' 8 L' + (p.x + 2) + ' 15 Z'" fill="#1c1917" />
      </g>
      <rect x="42" y="84" width="116" height="80" rx="8" class="c-main" />
      <rect x="38" y="74" width="124" height="18" rx="6" class="c-dark" />
      <circle cx="100" cy="128" r="17" fill="#fbf7f0" opacity="0.85" />
      <text
        x="100"
        y="134"
        text-anchor="middle"
        font-size="16"
        font-weight="700"
        font-family="Playfair Display Variable, serif"
        fill="#1c1917"
      >
        HB
      </text>
    </g>

    <!-- WASHI TAPE -->
    <g v-else-if="kind === 'washi'">
      <path d="M138 128 Q170 140 176 170 L150 168 Z" class="c-light" />
      <circle cx="100" cy="100" r="62" class="c-main" />
      <circle
        cx="100"
        cy="100"
        r="46"
        fill="none"
        stroke="#fff"
        stroke-opacity="0.35"
        stroke-width="3"
        stroke-dasharray="3 7"
      />
      <circle cx="100" cy="100" r="62" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="2" />
      <circle cx="100" cy="100" r="28" fill="#f5efe6" />
      <circle cx="100" cy="100" r="19" fill="#d6c9b0" />
    </g>

    <!-- BRUSH PEN DUO -->
    <g v-else-if="kind === 'brush'">
      <g
        v-for="dy in [-14, 14]"
        :key="dy"
        :transform="'rotate(-28 100 100) translate(0 ' + dy + ')'"
      >
        <path d="M20 100 L48 95 L48 105 Z" fill="#1c1917" />
        <rect x="46" y="92" width="90" height="16" rx="8" class="c-main" />
        <rect x="112" y="90" width="60" height="20" rx="10" class="c-dark" />
        <rect x="54" y="95" width="48" height="3" rx="1.5" fill="#fff" opacity="0.3" />
      </g>
    </g>

    <!-- WAX SEAL KIT -->
    <g v-else-if="kind === 'seal'">
      <path
        d="M100 52 C120 48 138 60 144 78 C156 92 150 118 138 130 C130 148 108 156 92 150 C70 150 54 134 52 114 C44 96 54 70 74 62 C82 54 92 52 100 52 Z"
        class="c-main"
      />
      <circle cx="98" cy="102" r="30" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="3" />
      <path
        d="M98 82 C98 82 84 98 84 108 a14 14 0 0 0 28 0 c0 -10 -14 -26 -14 -26 z"
        fill="#fff"
        fill-opacity="0.4"
      />
      <g transform="rotate(24 150 60)">
        <rect x="140" y="10" width="20" height="50" rx="9" fill="#6b4a2f" />
        <rect x="132" y="58" width="36" height="12" rx="3" fill="#c8963e" />
      </g>
    </g>

    <!-- LEATHER JOURNAL -->
    <g v-else-if="kind === 'journal'">
      <rect x="44" y="24" width="112" height="148" rx="8" class="c-main" />
      <rect x="44" y="24" width="12" height="148" rx="8" class="c-dark" />
      <rect
        x="50"
        y="32"
        width="100"
        height="132"
        rx="4"
        fill="none"
        stroke="#fbf7f0"
        stroke-opacity="0.45"
        stroke-dasharray="4 4"
        stroke-width="2"
      />
      <rect x="124" y="24" width="20" height="148" class="c-dark" />
      <circle cx="134" cy="98" r="7" fill="#c8963e" />
      <path d="M82 60 h30 M82 70 h20" stroke="#fbf7f0" stroke-opacity="0.6" stroke-width="3" stroke-linecap="round" />
    </g>

    <!-- STICKY NOTE CUBE -->
    <g v-else-if="kind === 'notes'">
      <polygon points="55,70 72,54 160,54 143,70" class="c-light" />
      <polygon points="143,70 160,54 160,142 143,158" class="c-dark" />
      <rect x="55" y="70" width="88" height="88" class="c-main" />
      <path
        d="M143 82 L160 66 M143 96 L160 80 M143 110 L160 94 M143 124 L160 108"
        stroke="#fff"
        stroke-opacity="0.35"
        stroke-width="1.5"
      />
      <path
        d="M70 102 q8 -10 16 0 t16 0 t16 0"
        fill="none"
        stroke="#1c1917"
        stroke-opacity="0.5"
        stroke-width="3"
        stroke-linecap="round"
      />
      <path d="M70 124 h46" stroke="#1c1917" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round" />
    </g>
  </svg>
</template>

<style scoped>
/* fill: var(--c) means: "use whatever colour the parent passed in".
   The transition makes colour changes fade instead of snap. */
.c-main {
  fill: var(--c);
  transition: fill 0.45s ease;
}
.c-dark {
  fill: color-mix(in srgb, var(--c) 62%, black);
  transition: fill 0.45s ease;
}
.c-light {
  fill: color-mix(in srgb, var(--c) 68%, white);
  transition: fill 0.45s ease;
}
</style>