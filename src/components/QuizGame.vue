<script setup>
// Série de questions. Avec la prop `boss`, devient l'épreuve du « boss amical » à aider.
import { ref, computed } from 'vue'
import QuestionCard from './QuestionCard.vue'
import { sfx } from '../audio.js'

const props = defineProps({ questions: Array, boss: Object })
const emit = defineEmits(['answer', 'done'])

const index = ref(0)
const solved = ref(false)
const helped = ref(0)
const last = computed(() => index.value === props.questions.length - 1)

function onSolved(first) {
  solved.value = true
  helped.value++
  emit('answer', first)
}
function next() {
  sfx.click()
  if (last.value) return emit('done')
  index.value++
  solved.value = false
}
</script>

<template>
  <div>
    <!-- « Ami à aider » : le personnage demande de l'aide (jamais de combat, jamais d'échec). -->
    <div v-if="boss" class="boss">
      <div class="boss-face" :class="{ happy: helped === questions.length }" aria-hidden="true">{{ boss.emoji }}</div>
      <div class="bubble boss-bubble">
        <strong>{{ boss.name }}</strong><br>{{ helped === questions.length ? 'Merci, mon héros ! Tu m\'as beaucoup aidé !' : boss.text }}
        <div class="gauge" :aria-label="`Aide : ${helped} sur ${questions.length}`">
          <span v-for="n in questions.length" :key="n">{{ n <= helped ? '💛' : '🤍' }}</span>
        </div>
      </div>
    </div>
    <!-- Quiz : une barre de progression, puis la question. -->
    <div v-else class="progress toon-progress mb-3" role="progressbar" :aria-valuenow="index + 1" aria-valuemin="1" :aria-valuemax="questions.length">
      <div class="progress-bar" :style="{ width: ((index + (solved ? 1 : 0)) / questions.length) * 100 + '%' }"></div>
    </div>

    <QuestionCard :q="questions[index]" @solved="onSolved" />

    <div class="text-center mt-3" style="min-height:64px">
      <button v-if="solved" class="btn-toon green big" @click="next">{{ last ? 'Terminer ➜' : 'Suivant ➜' }}</button>
    </div>
  </div>
</template>
