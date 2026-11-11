<script setup>
// Une question à 3 gros boutons. Jamais de « perdu » : on réessaie jusqu'à trouver.
import { ref, watch, onMounted } from 'vue'
import { sfx, speak } from '../audio.js'

const props = defineProps({ q: { type: Object, required: true } })
const emit = defineEmits(['solved'])

const wrong = ref([])
const solved = ref(false)

function start() {
  wrong.value = []
  solved.value = false
  speak(props.q.say)
}
onMounted(start)
watch(() => props.q, start)

function choose(i) {
  if (solved.value || wrong.value.includes(i)) return
  if (i === props.q.answer) {
    solved.value = true
    sfx.ok()
    speak(props.q.choices[i].say || props.q.after)
    emit('solved', wrong.value.length === 0)
  } else {
    wrong.value.push(i)
    sfx.retry()
  }
}
</script>

<template>
  <div class="qcard">
    <div class="d-flex align-items-center justify-content-center gap-3 mb-2">
      <div v-if="q.box" class="q-box">
        <div v-if="q.box.word" class="read-word ar" lang="ar">{{ q.box.word }}</div>
        <div v-if="q.box.letters" class="slots" dir="rtl"><span v-for="(ch, i) in q.box.letters" :key="i" class="slot filled ar" lang="ar">{{ ch }}</span></div>
        <div v-if="q.box.ar" class="verse" lang="ar">{{ q.box.ar }}</div>
        <div v-if="q.box.tr" class="learn-tr">{{ q.box.tr }}</div>
        <div v-if="q.box.text" class="q-quote">« {{ q.box.text }} »</div>
      </div>
      <div v-else-if="q.big" class="q-big" :class="{ ar: q.bigAr }" :lang="q.bigAr ? 'ar' : null">{{ q.big }}</div>
      <button class="btn-toon btn-round cyan" title="Réécouter" aria-label="Réécouter" @click="speak(q.say)">🔊</button>
    </div>
    <div v-if="q.sub" class="q-sub">{{ q.sub }}</div>
    <h2 class="q-prompt">{{ q.prompt }}</h2>

    <div class="row g-3 justify-content-center">
      <div v-for="(c, i) in q.choices" :key="i" class="col-12" :class="{ 'col-sm-4': !q.wide }">
        <button class="btn-toon choice w-100"
          :class="{ good: solved && i === q.answer, off: wrong.includes(i), wide: q.wide }"
          :disabled="wrong.includes(i) || (solved && i !== q.answer)" @click="choose(i)">
          <span v-if="c.big" class="c-big" :class="{ ar: c.ar && !c.text }" :lang="c.ar && !c.text ? 'ar' : null">{{ c.big }}</span>
          <span v-if="c.text" class="c-text" :class="{ ar: c.ar, verse: c.verse, small: c.small, word: c.word }" :lang="c.ar || c.verse ? 'ar' : null">{{ c.text }}</span>
          <span v-if="c.sub" class="c-sub">{{ c.sub }}</span>
        </button>
      </div>
    </div>

    <div class="q-feedback" aria-live="polite">
      <span v-if="solved" class="bravo">🎉 Bravo ! <small v-if="q.info">{{ q.info }}</small></span>
      <span v-else-if="wrong.length" class="retry">💪 Presque ! Essaie encore !</span>
    </div>
  </div>
</template>
