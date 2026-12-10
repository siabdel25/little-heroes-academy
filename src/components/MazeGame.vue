<script setup>
// Jeu narratif : se déplacer sur la carte, ouvrir 3 portes en résolvant des énigmes,
// écouter la boussole magique (droite / gauche / haut / bas) et rejoindre le trésor.
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import Mascot from './Mascot.vue'
import QuestionCard from './QuestionCard.vue'
import { compassWords } from '../levels.js'
import { sfx, speak } from '../audio.js'

const props = defineProps({ map: Array, gates: Array, guide: String, wall: String, lang: String })
const emit = defineEmits(['answer', 'bonus', 'done'])

const grid = reactive(props.map.map(r => r.split('')))
const pos = reactive({ x: 1, y: 1 })
grid.forEach((row, y) => row.forEach((c, x) => { if (c === 'S') { pos.x = x; pos.y = y; row[x] = '.' } }))

const keys = ref(0)
const NEEDED = 3
// Nombre de portes restantes, au singulier ou au pluriel (« encore 1 porte », « encore 2 portes »).
const gatesLeft = () => { const n = NEEDED - keys.value; return n <= 1 ? `${n} porte` : `${n} portes` }
const hint = ref('Utilise les flèches pour avancer. Ouvre les 3 portes 🚪 puis rejoins le trésor 💎 !')
const gate = ref(null)      // { q, x, y, solved }
const compass = ref(null)   // { dir, x, y, missed }
const finished = ref(false)

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
const ARROWS = { up: '⬆️', down: '⬇️', left: '⬅️', right: '➡️' }

function sayCompass() {
  const w = compassWords[props.lang][compass.value.dir]
  speak([{ text: 'La boussole magique dit :', lang: 'fr' }, { text: w.w, lang: props.lang }])
}

function move(dir) {
  if (finished.value || gate.value) return
  if (compass.value) return answerCompass(dir)
  const [dx, dy] = DIRS[dir]
  const x = pos.x + dx, y = pos.y + dy
  const t = grid[y] && grid[y][x]
  if (!t || t === '#') return sfx.bump()
  if ('ABC'.includes(t)) {
    gate.value = { q: props.gates['ABC'.indexOf(t)], x, y, solved: false }
    return
  }
  if (t === 'G' && keys.value < NEEDED) {
    hint.value = `Le trésor est fermé ! Il te faut encore ${gatesLeft()} 🔑. Cherche ${NEEDED - keys.value <= 1 ? 'la porte' : 'les portes'} 🚪.`
    return sfx.bump()
  }
  pos.x = x; pos.y = y
  sfx.step()
  if (t === '*') { grid[y][x] = '.'; sfx.coin(); emit('bonus', 5); hint.value = '⭐ Une étoile ! +5 points' }
  if (t === 'D') {
    const dirs = Object.keys(DIRS)
    compass.value = { dir: dirs[Math.floor(Math.random() * 4)], x, y, missed: false }
    sayCompass()
  }
  if (t === 'G') { finished.value = true; sfx.win(); hint.value = '💎 Tu as trouvé le trésor !' }
}

function answerCompass(dir) {
  const c = compass.value
  if (dir === c.dir) {
    sfx.ok()
    emit('answer', !c.missed)
    grid[c.y][c.x] = '.'
    compass.value = null
    hint.value = '🧭 Bien joué ! Continue ton chemin.'
  } else {
    c.missed = true
    sfx.retry()
  }
}

function gateSolved(first) {
  gate.value.solved = true
  emit('answer', first)
}
function closeGate() {
  const g = gate.value
  grid[g.y][g.x] = '.'
  keys.value++
  sfx.door()
  gate.value = null
  hint.value = keys.value >= NEEDED ? '🔑 Tu as toutes les clés ! Va vite au trésor 💎 !' : `🔑 Porte ouverte ! Encore ${gatesLeft()}.`
}

function onKey(e) {
  const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }
  if (map[e.key]) { e.preventDefault(); move(map[e.key]) }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const tileIcon = t => ({ '#': props.wall, '*': '⭐', D: '🧭', G: '💎', A: '🚪', B: '🚪', C: '🚪' }[t] || '')
</script>

<template>
  <div class="maze-wrap">
    <div class="d-flex justify-content-between align-items-center mb-2">
      <div class="keys" :aria-label="`${keys} clés sur ${NEEDED}`">
        <span v-for="n in NEEDED" :key="n" :class="{ dim: n > keys }">🔑</span>
      </div>
      <div class="maze-hint" aria-live="polite">{{ hint }}</div>
    </div>

    <div class="maze" :style="{ gridTemplateColumns: `repeat(${grid[0].length}, 1fr)` }">
      <template v-for="(row, y) in grid" :key="y">
        <div v-for="(t, x) in row" :key="x" class="tile" :class="{ wall: t === '#', goal: t === 'G' }">
          <Mascot v-if="pos.x === x && pos.y === y" :kind="guide" class="hero" />
          <span v-else>{{ tileIcon(t) }}</span>
        </div>
      </template>
    </div>

    <div v-if="!finished" class="dpad" aria-label="Flèches de déplacement">
      <button class="btn-toon orange up" aria-label="Haut" @click="move('up')">⬆️</button>
      <button class="btn-toon orange left" aria-label="Gauche" @click="move('left')">⬅️</button>
      <button class="btn-toon orange right" aria-label="Droite" @click="move('right')">➡️</button>
      <button class="btn-toon orange down" aria-label="Bas" @click="move('down')">⬇️</button>
    </div>
    <div v-else class="text-center mt-3">
      <button class="btn-toon green big" @click="emit('done')">Terminer ➜</button>
    </div>

    <!-- Boussole magique : comprendre la direction dans la langue apprise -->
    <div v-if="compass" class="overlay">
      <div class="panel text-center">
        <div class="q-sub">🧭 La boussole magique dit :</div>
        <div class="d-flex align-items-center justify-content-center gap-3">
          <div class="q-big" :class="{ ar: lang === 'ar' }" :lang="lang">{{ compassWords[lang][compass.dir].w }}</div>
          <button class="btn-toon btn-round cyan" aria-label="Réécouter" @click="sayCompass">🔊</button>
        </div>
        <div v-if="compassWords[lang][compass.dir].tr" class="q-sub">{{ compassWords[lang][compass.dir].tr }}</div>
        <h2 class="q-prompt">Quelle flèche ?</h2>
        <div class="d-flex justify-content-center gap-3 flex-wrap">
          <button v-for="(a, d) in ARROWS" :key="d" class="btn-toon yellow big" :aria-label="d" @click="answerCompass(d)">{{ a }}</button>
        </div>
        <div class="q-feedback"><span v-if="compass.missed" class="retry">💪 Presque ! Essaie encore !</span></div>
      </div>
    </div>

    <!-- Porte : une énigme à résoudre -->
    <div v-if="gate" class="overlay">
      <div class="panel">
        <div class="q-sub text-center">🚪 Pour ouvrir la porte, réponds à l'énigme !</div>
        <QuestionCard :q="gate.q" @solved="gateSolved" />
        <div class="text-center mt-2" style="min-height:64px">
          <button v-if="gate.solved" class="btn-toon green big" @click="closeGate">Ouvrir la porte 🔑</button>
        </div>
      </div>
    </div>
  </div>
</template>
