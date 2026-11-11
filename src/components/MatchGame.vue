<script setup>
// Jeu d'association : toucher une carte à gauche, puis sa moitié à droite.
import { ref } from 'vue'
import { shuffle } from '../levels.js'
import { sfx, speak } from '../audio.js'

const props = defineProps({ pairs: Array })
const emit = defineEmits(['answer', 'done'])

const lefts = props.pairs.map((p, i) => ({ ...p, id: i }))
const rights = shuffle(lefts.map(p => ({ id: p.id, label: p.right })))
const picked = ref(null)
const done = ref([])
const missed = ref([])   // paires déjà ratées une fois
const shake = ref(null)

function pickLeft(p) {
  if (done.value.includes(p.id)) return
  sfx.click()
  picked.value = p.id
  speak(p.say)
}
function pickRight(r) {
  if (picked.value === null || done.value.includes(r.id)) return
  if (r.id === picked.value) {
    done.value.push(r.id)
    sfx.ok()
    emit('answer', !missed.value.includes(r.id))
    picked.value = null
  } else {
    if (!missed.value.includes(picked.value)) missed.value.push(picked.value)
    sfx.retry()
    shake.value = r.id
    setTimeout(() => (shake.value = null), 400)
  }
}
</script>

<template>
  <div>
    <h2 class="q-prompt">Relie chaque carte à sa moitié !</h2>
    <p class="q-sub">Touche une carte jaune, puis la bonne carte bleue.</p>
    <div class="row g-3">
      <div class="col-6 d-grid gap-3">
        <button v-for="p in lefts" :key="p.id" class="btn-toon match yellow"
          :class="{ sel: picked === p.id, good: done.includes(p.id) }" :disabled="done.includes(p.id)" @click="pickLeft(p)">
          <span :class="{ ar: p.leftAr, 'm-big': p.leftAr || [...p.left].length <= 2 }" :lang="p.leftAr ? 'ar' : null">{{ p.left }}</span>
          <small v-if="p.sub" class="verse d-block" lang="ar">{{ p.sub }}</small>
        </button>
      </div>
      <div class="col-6 d-grid gap-3">
        <button v-for="r in rights" :key="r.id" class="btn-toon match cyan"
          :class="{ good: done.includes(r.id), shake: shake === r.id }" :disabled="done.includes(r.id)" @click="pickRight(r)">
          {{ r.label }}
        </button>
      </div>
    </div>
    <div class="q-feedback" aria-live="polite">
      <span v-if="shake !== null" class="retry">💪 Presque ! Essaie encore !</span>
    </div>
    <div class="text-center mt-2" style="min-height:64px">
      <button v-if="done.length === lefts.length" class="btn-toon green big" @click="emit('done')">Terminer ➜</button>
    </div>
  </div>
</template>
