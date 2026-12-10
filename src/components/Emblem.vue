<script setup>
// Emblème ORIGINAL du jeu, d'inspiration marocaine : deux lionceaux cartoon sous l'étoile verte,
// dans un médaillon rouge et or. Ce n'est volontairement PAS le blason royal du Maroc
// (emblème d'État protégé, dont la devise est un verset du Coran, jamais retapé à la main ici) :
// ni couronne, ni écu, ni devise.
//
// Chaque lionceau est dessiné autour de (0, 0) puis placé et agrandi (`translate` + `scale`).
// `regard` décale le visage vers l'étoile : les deux lionceaux se regardent.
const lions = [{ x: 35, regard: 2 }, { x: 85, regard: -2 }]
const criniere = Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5)
</script>

<template>
  <svg viewBox="0 0 120 120" class="emblem" role="img" aria-label="Emblème : deux lionceaux sous une étoile">
    <g stroke="#2b2140" stroke-linejoin="round" stroke-linecap="round">
      <!-- Médaillon -->
      <circle cx="60" cy="60" r="57" fill="#D9A93A" stroke-width="4" />
      <circle cx="60" cy="60" r="50" fill="#C1272D" stroke-width="3" />
      <circle cx="60" cy="60" r="45" fill="none" stroke="#F3D27A" stroke-width="2" stroke-dasharray="4 4" />

      <!-- Étoile verte à cinq branches, tracée d'un seul trait -->
      <path d="M60 22 L67.05 43.71 L48.59 30.29 L71.41 30.29 L52.95 43.71 Z" fill="none" stroke="#2b2140" stroke-width="6.5" />
      <path d="M60 22 L67.05 43.71 L48.59 30.29 L71.41 30.29 L52.95 43.71 Z" fill="none" stroke="#1F9D55" stroke-width="3" />

      <!-- Deux lionceaux qui se regardent -->
      <g v-for="l in lions" :key="l.x" :transform="`translate(${l.x} 74) scale(1.3)`">
        <circle v-for="(a, i) in criniere" :key="i" :cx="11 * Math.cos(a)" :cy="11 * Math.sin(a)" r="5.5" fill="#E07B1A" stroke-width="2" />
        <circle r="12" fill="#E8912A" stroke-width="0" />
        <circle :cx="-6 + l.regard" cy="-8" r="3.2" fill="#FFC94A" stroke-width="1.6" />
        <circle :cx="6 + l.regard" cy="-8" r="3.2" fill="#FFC94A" stroke-width="1.6" />
        <circle :cx="l.regard" r="8.5" fill="#FFC94A" stroke-width="2" />
        <circle :cx="-3 + l.regard * 1.5" cy="-1.5" r="1.4" fill="#2b2140" stroke-width="0" />
        <circle :cx="3 + l.regard * 1.5" cy="-1.5" r="1.4" fill="#2b2140" stroke-width="0" />
        <path :d="`M${-2 + l.regard * 1.5} 2.2 h4 l-2 2.2 Z`" fill="#2b2140" stroke-width="0.8" />
        <path :d="`M${-2.5 + l.regard * 1.5} 5.5 q2.5 2 5 0`" fill="none" stroke-width="1.2" />
      </g>
    </g>
  </svg>
</template>
