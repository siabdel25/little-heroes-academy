<script setup>
// « Ami à aider » des niveaux de lecture : reconstruire un mot arabe lettre par lettre.
import { ref, computed, onMounted } from 'vue'
import { shuffle } from '../levels.js'
import { sfx, speak } from '../audio.js'

const props = defineProps({ words: Array, boss: Object })
const emit = defineEmits(['answer', 'done'])

const index = ref(0)
const helped = ref(0)
const word = computed(() => props.words[index.value])
const last = computed(() => index.value === props.words.length - 1)

const tiles = ref([])
const pos = ref(0)          // nombre de lettres déjà posées
const missed = ref(false)
const done = ref(false)
const shake = ref(null)

function listen() { speak([{ text: 'Écris le mot : ' + word.value.fr, lang: 'fr' }, { text: word.value.vow, lang: 'ar' }]) }
function setup() {
  const letters = word.value.letters
  let mixed = letters
  for (let i = 0; i < 6 && mixed.join('') === letters.join(''); i++) mixed = shuffle(letters)
  tiles.value = mixed.map((ch, id) => ({ id, ch, used: false }))
  pos.value = 0
  missed.value = false
  done.value = false
  listen()
}
onMounted(setup)

function tap(t) {
  if (t.used || done.value) return
  if (t.ch === word.value.letters[pos.value]) {
    t.used = true
    pos.value++
    sfx.click()
    if (pos.value === word.value.letters.length) {
      done.value = true
      helped.value++
      sfx.ok()
      speak({ text: word.value.vow, lang: 'ar' })
      emit('answer', !missed.value)
    }
  } else {
    missed.value = true
    sfx.retry()
    shake.value = t.id
    setTimeout(() => (shake.value = null), 400)
  }
}
function next() {
  sfx.click()
  if (last.value) return emit('done')
  index.value++
  setup()
}
</script>

<template>
  <div>
    <div class="boss">
      <div class="boss-face" :class="{ happy: helped === words.length }">{{ boss.emoji }}</div>
      <div class="bubble boss-bubble">
        <strong>{{ boss.name }}</strong><br>{{ helped === words.length ? 'Merci, mon héros ! Tous mes mots sont réparés !' : boss.text }}
        <div class="gauge" :aria-label="`Aide : ${helped} sur ${words.length}`">
          <span v-for="n in words.length" :key="n">{{ n <= helped ? '💛' : '🤍' }}</span>
        </div>
      </div>
    </div>

    <div class="d-flex align-items-center justify-content-center gap-3">
      <div class="q-big">{{ word.emoji }}</div>
      <button class="btn-toon btn-round cyan" aria-label="Réécouter" @click="listen">🔊</button>
    </div>
    <div class="q-sub">{{ word.fr }} · <em>{{ word.tr }}</em></div>
    <h2 class="q-prompt">Touche les lettres dans l'ordre. On commence à droite !</h2>

    <!-- Les cases se remplissent de droite à gauche, comme on écrit en arabe -->
    <div class="slots" dir="rtl" aria-hidden="true">
      <span v-for="(ch, i) in word.letters" :key="i" class="slot ar" :class="{ filled: i < pos, next: i === pos && !done }">{{ i < pos ? ch : '' }}</span>
    </div>
    <div class="built ar" lang="ar" aria-live="polite">{{ done ? word.vow : word.ar.slice(0, pos) || ' ' }}</div>

    <div class="letter-tiles">
      <button v-for="t in tiles" :key="index + '-' + t.id" class="btn-toon yellow letter-tile ar" lang="ar"
        :class="{ used: t.used, shake: shake === t.id }" :disabled="t.used || done" @click="tap(t)">{{ t.ch }}</button>
    </div>

    <div class="q-feedback" aria-live="polite">
      <span v-if="done" class="bravo">🎉 Bravo ! <small>{{ word.vow }} se lit « {{ word.tr }} ».</small></span>
      <span v-else-if="shake !== null" class="retry">💪 Presque ! Essaie encore !</span>
    </div>
    <div class="text-center" style="min-height:64px">
      <button v-if="done" class="btn-toon green big" @click="next">{{ last ? 'Terminer ➜' : 'Suivant ➜' }}</button>
    </div>
  </div>
</template>
