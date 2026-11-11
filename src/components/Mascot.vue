<script setup>
// Mascottes originales dessinées en SVG : Nour (chatte), Leo (renard), Hakim (hibou).
defineProps({ kind: { type: String, default: 'nour' } })
</script>

<template>
  <svg viewBox="0 0 120 120" class="mascot" aria-hidden="true">
    <g stroke="#2b2140" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <template v-if="kind === 'nour'">
        <path d="M22 50 L20 12 L52 30 Z" fill="#FFB02E" />
        <path d="M98 50 L100 12 L68 30 Z" fill="#FFB02E" />
        <path d="M28 38 L27 22 L42 31 Z" fill="#FF8FB8" stroke-width="2" />
        <path d="M92 38 L93 22 L78 31 Z" fill="#FF8FB8" stroke-width="2" />
        <ellipse cx="60" cy="68" rx="46" ry="40" fill="#FFC94A" />
        <ellipse cx="60" cy="84" rx="20" ry="14" fill="#FFF4D6" stroke-width="0" />
        <path d="M8 70 H26 M8 82 H26 M94 70 H112 M94 82 H112" stroke-width="2.5" fill="none" />
        <path d="M54 76 L66 76 L60 83 Z" fill="#FF6FA5" stroke-width="3" />
        <path d="M60 83 Q52 94 46 87 M60 83 Q68 94 74 87" fill="none" stroke-width="3" />
        <path d="M70 22 q10 -12 18 0 q-8 10 -18 0 Z M70 22 q-10 -12 -18 0 q8 10 18 0 Z" fill="#FF4F8B" stroke-width="3" />
      </template>
      <template v-else-if="kind === 'leo'">
        <path d="M20 54 L14 6 L50 30 Z" fill="#FF7A1A" />
        <path d="M100 54 L106 6 L70 30 Z" fill="#FF7A1A" />
        <path d="M17 22 L14 6 L28 15 Z M103 22 L106 6 L92 15 Z" fill="#2b2140" stroke-width="1" />
        <path d="M60 110 L14 62 Q20 28 60 28 Q100 28 106 62 Z" fill="#FF8A3D" />
        <path d="M60 110 L22 70 Q40 66 50 80 L60 84 L70 80 Q80 66 98 70 Z" fill="#FFF4E6" stroke-width="0" />
        <ellipse cx="60" cy="98" rx="7" ry="5" fill="#2b2140" />
      </template>
      <template v-else>
        <path d="M24 40 L18 10 L46 26 Z M96 40 L102 10 L74 26 Z" fill="#128C80" />
        <ellipse cx="60" cy="68" rx="46" ry="44" fill="#19B5A5" />
        <ellipse cx="60" cy="92" rx="26" ry="18" fill="#C9F5EC" stroke-width="0" />
        <circle cx="40" cy="60" r="20" fill="#FFD23F" />
        <circle cx="80" cy="60" r="20" fill="#FFD23F" />
        <path d="M52 76 L68 76 L60 90 Z" fill="#FF8A3D" />
      </template>
      <!-- yeux communs -->
      <g v-if="kind === 'hakim'">
        <circle cx="40" cy="60" r="12" fill="#fff" /><circle cx="80" cy="60" r="12" fill="#fff" />
        <circle cx="42" cy="61" r="5" fill="#2b2140" stroke-width="0" /><circle cx="78" cy="61" r="5" fill="#2b2140" stroke-width="0" />
      </g>
      <g v-else>
        <ellipse cx="42" cy="60" rx="10" ry="12" fill="#fff" /><ellipse cx="78" cy="60" rx="10" ry="12" fill="#fff" />
        <circle cx="44" cy="62" r="5" fill="#2b2140" stroke-width="0" /><circle cx="76" cy="62" r="5" fill="#2b2140" stroke-width="0" />
        <circle cx="46" cy="59" r="1.8" fill="#fff" stroke-width="0" /><circle cx="78" cy="59" r="1.8" fill="#fff" stroke-width="0" />
      </g>
    </g>
  </svg>
</template>
