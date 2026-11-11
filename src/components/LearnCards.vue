<script setup>
// Étape « J'apprends » : des cartes à écouter et répéter avant de jouer (sourates, phrases, piliers).
import { ref, computed, onMounted } from 'vue'
import { sfx, speak } from '../audio.js'

const props = defineProps({ cards: Array })
const emit = defineEmits(['done'])

const index = ref(0)
const card = computed(() => props.cards[index.value])
const last = computed(() => index.value === props.cards.length - 1)

function listen() { speak(card.value.say) }
function go(step) {
  sfx.click()
  index.value = Math.min(props.cards.length - 1, Math.max(0, index.value + step))
  listen()
}
onMounted(listen)
</script>

<template>
  <div class="learn">
    <div class="progress toon-progress mb-3" role="progressbar" :aria-valuenow="index + 1" aria-valuemin="1" :aria-valuemax="cards.length">
      <div class="progress-bar" :style="{ width: ((index + 1) / cards.length) * 100 + '%' }"></div>
    </div>

    <div class="learn-card" :key="index">
      <div v-if="card.kicker" class="q-sub">{{ card.kicker }}</div>
      <div v-if="card.big" class="q-big">{{ card.big }}</div>
      <div v-if="card.title" class="learn-title">{{ card.title }}</div>
      <div v-if="card.word" class="read-word ar" lang="ar">{{ card.word }}</div>
      <div v-if="card.letters" class="slots" dir="rtl"><span v-for="(ch, i) in card.letters" :key="i" class="slot filled ar" lang="ar">{{ ch }}</span></div>
      <div v-if="card.ar" class="learn-ar ar" lang="ar">{{ card.ar }}</div>
      <div v-if="card.verse" class="verse big" lang="ar">{{ card.verse }}</div>
      <div v-if="card.tr" class="learn-tr">{{ card.tr }}</div>
      <p class="learn-fr">{{ card.fr }}</p>
      <button class="btn-toon cyan big" @click="listen">🔊 Écouter</button>
    </div>

    <div class="d-flex justify-content-between align-items-center gap-2 mt-3">
      <button class="btn-toon" :disabled="index === 0" :style="{ visibility: index === 0 ? 'hidden' : 'visible' }" @click="go(-1)">⬅ Avant</button>
      <span class="fw-bold">{{ index + 1 }} / {{ cards.length }}</span>
      <button v-if="!last" class="btn-toon yellow big" @click="go(1)">Suivant ➜</button>
      <button v-else class="btn-toon green big" @click="emit('done')">On joue ! ➜</button>
    </div>
  </div>
</template>
