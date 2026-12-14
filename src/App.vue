<script setup>
import { ref, reactive, computed } from 'vue'
import Mascot from './components/Mascot.vue'
import QuizGame from './components/QuizGame.vue'
import MatchGame from './components/MatchGame.vue'
import MazeGame from './components/MazeGame.vue'
import LearnCards from './components/LearnCards.vue'
import WordBuilder from './components/WordBuilder.vue'
import Emblem from './components/Emblem.vue'
import InstallHelp from './components/InstallHelp.vue'
import Settings from './components/Settings.vue'
import { worlds } from './levels.js'
import { save, resetSave } from './store.js'
import { install } from './install.js'
import { sfx, speak, stopSpeaking, voiceReport } from './audio.js'

// ---------- Navigation ----------
const view = ref('home')            // home | world | play | between | result
const world = ref(null)
const levelIndex = ref(0)
const level = computed(() => world.value && world.value.levels[levelIndex.value])
const data = ref(null)              // épreuves générées pour le niveau en cours
const stage = ref(0)
// Les niveaux qui ont des cartes à apprendre (sourates, phrases, piliers) commencent par « J'apprends ».
const STAGES = computed(() => [
  ...(data.value && data.value.learn ? [{ icon: '📖', name: 'J\'apprends', type: 'learn' }] : []),
  { icon: '❓', name: 'Quiz', type: 'quiz' },
  { icon: '🎯', name: 'Association', type: 'match' },
  { icon: '🗺️', name: 'Carte au trésor', type: 'maze' },
  { icon: '🤝', name: 'Un ami à aider', type: 'boss' },
])
const stageType = computed(() => STAGES.value[stage.value].type)

// ---------- Score en cours ----------
const run = reactive({ points: 0, total: 0, first: 0, streak: 0 })
const toast = ref('')
let toastTimer = null
function showToast(t) {
  toast.value = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1600)
}
function add(n) { run.points += n; save.points += n }
function onAnswer(first) {
  run.total++
  if (first) {
    run.first++; run.streak++
    add(10)
    if (run.streak % 3 === 0) { add(5); showToast(`🔥 Série de ${run.streak} ! +5 bonus`) } else showToast('+10')
  } else { run.streak = 0; add(5); showToast('+5') }
}
function onBonus(n) { add(n) }

const keyOf = (w, i) => `${w.id}-${i}`
const starsOf = (w, i) => save.stars[keyOf(w, i)] || 0
// Un niveau déjà réussi reste ouvert, même si un niveau inséré avant lui (voyelles) n'est pas encore fait.
const unlocked = (w, i) => save.unlockAll || i === 0 || starsOf(w, i) > 0 || starsOf(w, i - 1) > 0
const worldStars = w => w.levels.reduce((s, _, i) => s + starsOf(w, i), 0)
const stickers = computed(() => worlds.flatMap(w => w.levels.map((l, i) => ({ emoji: l.sticker, got: starsOf(w, i) > 0, title: l.title }))))

function openWorld(w) {
  sfx.click()
  world.value = w
  view.value = 'world'
  speak({ text: w.hello, lang: 'fr' })
}
function startLevel(i) {
  if (!unlocked(world.value, i)) return sfx.bump()
  sfx.click()
  levelIndex.value = i
  data.value = level.value.build()
  Object.assign(run, { points: 0, total: 0, first: 0, streak: 0 })
  stage.value = 0
  view.value = 'play'
}
const earned = ref(0)
function stageDone() {
  stopSpeaking()
  if (stage.value < STAGES.value.length - 1) { sfx.door(); view.value = 'between'; return }
  add(50)
  const ratio = run.total ? run.first / run.total : 1
  earned.value = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1
  const k = keyOf(world.value, levelIndex.value)
  save.stars[k] = Math.max(save.stars[k] || 0, earned.value)
  sfx.win()
  view.value = 'result'
  speak({ text: 'Bravo ! Tu as terminé le niveau !', lang: 'fr' })
}
function nextStage() { sfx.click(); stage.value++; view.value = 'play' }
function goHome() { sfx.click(); stopSpeaking(); view.value = 'home' }
function backToWorld() { sfx.click(); stopSpeaking(); view.value = 'world' }
const hasNext = computed(() => world.value && levelIndex.value < world.value.levels.length - 1)

// ---------- Espace parent ----------
const parent = reactive({ open: false, ok: false, a: 0, b: 0, input: '', confirm: false })
function openParent() {
  Object.assign(parent, { open: true, ok: false, a: 6 + Math.floor(Math.random() * 4), b: 6 + Math.floor(Math.random() * 4), input: '', confirm: false })
}
function checkParent() {
  if (Number(parent.input) !== parent.a * parent.b) { parent.input = ''; return }
  parent.ok = true
  voiceReport().then(r => { voices.value = r })
}
// Voix disponibles sur l'appareil : seulement dans l'espace parent, l'enfant n'en voit rien.
const voices = ref(null)
function doReset() { resetSave(); parent.open = false }

// ---------- Réglages (partage par QR code réservé à l'admin, à propos) ----------
const settingsOpen = ref(false)
</script>

<template>
  <div class="sky">
    <div class="cloud c1"></div><div class="cloud c2"></div><div class="hills"></div>

    <!-- Bandeau d'inspiration marocaine : rouge et vert, motif de zellige, emblème aux deux lionceaux. -->
    <header class="topbar-band" :class="{ 'avec-accueil': view !== 'home' }">
      <div class="topbar container">
        <button v-if="view !== 'home'" class="btn-toon btn-round yellow" aria-label="Accueil" @click="goHome">🏠</button>
        <Emblem class="topbar-emblem" />
        <div class="brand-block">
          <div class="brand">Little Heroes Academy</div>
          <div class="brand-sub">Arabe · Anglais · Islam</div>
        </div>
        <div class="score-pill" aria-label="Points">⭐ {{ save.points }}</div>
      </div>
    </header>

    <main class="container game">
      <!-- ACCUEIL -->
      <section v-if="view === 'home'">
        <InstallHelp v-if="!install.installed && !save.installLater" mode="banner" class="mt-3" />
        <h1 class="title">Choisis ton monde !</h1>
        <div class="row g-4 justify-content-center">
          <div v-for="w in worlds" :key="w.id" class="col-12 col-md-4">
            <button class="world-card btn-toon w-100" :style="{ background: w.color }" @click="openWorld(w)">
              <Mascot :kind="w.guide" class="world-mascot" />
              <span class="world-sub">{{ w.subtitle }} · avec {{ w.guideName }}</span>
              <span class="world-title">{{ w.title }}</span>
              <span class="world-stars">⭐ {{ worldStars(w) }} / {{ (w.levels.length + (w.soon || 0)) * 3 }}</span>
            </button>
          </div>
        </div>

        <div class="panel mt-4">
          <h2 class="h5 fw-bold mb-2">Mes autocollants</h2>
          <div class="stickers">
            <span v-for="(s, i) in stickers" :key="i" class="sticker" :class="{ got: s.got }" :title="s.title">{{ s.got ? s.emoji : '❔' }}</span>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-3 justify-content-center mt-3">
          <button class="btn-toon" @click="openParent">👨‍👩‍👧 Espace parent</button>
          <button class="btn-toon" @click="sfx.click(); settingsOpen = true">⚙️ Réglages</button>
        </div>
      </section>

      <!-- CARTE DU MONDE -->
      <section v-else-if="view === 'world'">
        <div class="guide-line">
          <Mascot :kind="world.guide" class="guide" />
          <div class="bubble">{{ world.hello }}</div>
        </div>
        <h1 class="title">{{ world.title }}</h1>
        <div class="level-path">
          <button v-for="(l, i) in world.levels" :key="i" class="level-node btn-toon"
            :class="{ locked: !unlocked(world, i) }" :style="{ background: unlocked(world, i) ? world.color : '#d9d6e6' }" @click="startLevel(i)">
            <span class="num">{{ unlocked(world, i) ? i + 1 : '🔒' }}</span>
            <span class="lvl-title">{{ l.title }}</span>
            <span class="lvl-stars"><span v-for="n in 3" :key="n" :class="{ dim: n > starsOf(world, i) }">⭐</span></span>
          </button>
          <div v-for="n in world.soon || 0" :key="'s' + n" class="level-node soon">
            <span class="num">⏳</span><span class="lvl-title">Bientôt</span>
          </div>
        </div>
      </section>

      <!-- ÉPREUVES -->
      <section v-else-if="view === 'play'">
        <div class="stage-bar">
          <!-- Sur un téléphone, on garde le nom de l'étape en cours (sans lui, l'enfant ne sait pas où il en
               est) ; les autres gardent leur icône. Sur tablette et ordinateur, tous les noms s'affichent. -->
          <span v-for="(s, i) in STAGES" :key="i" class="stage-pill" :class="{ on: i === stage, done: i < stage }">
            <span aria-hidden="true">{{ s.icon }}</span><span class="stage-name" :class="{ 'non-courante': i !== stage }">{{ s.name }}</span>
            <span class="visually-hidden">{{ i < stage ? ' (terminée)' : i === stage ? ' (en cours)' : '' }}</span>
          </span>
          <span class="stage-pill run">🎯 {{ run.points }} <span v-if="run.streak >= 2">🔥{{ run.streak }}</span></span>
        </div>
        <div class="panel">
          <LearnCards v-if="stageType === 'learn'" :cards="data.learn" @done="stageDone" />
          <QuizGame v-else-if="stageType === 'quiz'" :key="'q' + levelIndex" :questions="data.quiz" @answer="onAnswer" @done="stageDone" />
          <MatchGame v-else-if="stageType === 'match'" :pairs="data.pairs" @answer="onAnswer" @done="stageDone" />
          <MazeGame v-else-if="stageType === 'maze'" :map="level.map" :gates="data.gates" :guide="world.guide" :wall="world.wall" :lang="world.compassLang"
            @answer="onAnswer" @bonus="onBonus" @done="stageDone" />
          <WordBuilder v-else-if="data.builder" :key="'w' + levelIndex" :words="data.builder" :boss="level.boss" @answer="onAnswer" @done="stageDone" />
          <QuizGame v-else :key="'b' + levelIndex" :questions="data.boss" :boss="level.boss" @answer="onAnswer" @done="stageDone" />
        </div>
      </section>

      <!-- ENTRE DEUX ÉPREUVES -->
      <section v-else-if="view === 'between'" class="text-center">
        <div class="panel">
          <Mascot :kind="world.guide" class="guide big bounce" />
          <h1 class="title">{{ stageType === 'learn' ? 'Tu as tout écouté. À toi de jouer !' : 'Super ! Épreuve réussie !' }}</h1>
          <p class="q-sub">Prochaine épreuve : {{ STAGES[stage + 1].icon }} {{ STAGES[stage + 1].name }}</p>
          <button class="btn-toon green big" @click="nextStage">Continuer ➜</button>
        </div>
      </section>

      <!-- RÉSULTAT DU NIVEAU -->
      <section v-else-if="view === 'result'" class="text-center">
        <div class="panel">
          <Mascot :kind="world.guide" class="guide big bounce" />
          <h1 class="title">Bravo, petit héros !</h1>
          <div class="big-stars"><span v-for="n in 3" :key="n" :class="{ dim: n > earned }">⭐</span></div>
          <p class="result-line">Tu as gagné <strong>{{ run.points }} points</strong> (dont +50 pour le niveau)</p>
          <p class="result-line">Nouvel autocollant : <span class="sticker got">{{ level.sticker }}</span></p>
          <div class="d-flex gap-3 justify-content-center flex-wrap mt-3">
            <button class="btn-toon yellow big" @click="startLevel(levelIndex)">🔁 Rejouer</button>
            <button v-if="hasNext" class="btn-toon green big" @click="startLevel(levelIndex + 1)">Niveau suivant ➜</button>
            <button class="btn-toon cyan big" @click="backToWorld">🗺️ Les niveaux</button>
          </div>
        </div>
      </section>
    </main>

    <div v-if="toast" class="toast-toon">{{ toast }}</div>

    <Settings v-if="settingsOpen" @close="settingsOpen = false" />

    <!-- ESPACE PARENT -->
    <div v-if="parent.open" class="overlay">
      <div class="panel" style="max-width:420px">
        <h2 class="h4 fw-bold">Espace parent</h2>
        <form v-if="!parent.ok" @submit.prevent="checkParent">
          <label class="form-label" for="pcode">Pour entrer : combien font {{ parent.a }} × {{ parent.b }} ?</label>
          <input id="pcode" v-model="parent.input" class="form-control form-control-lg mb-3" inputmode="numeric" autocomplete="off">
          <button class="btn-toon green" type="submit">Entrer</button>
        </form>
        <div v-else>
          <div class="form-check form-switch fs-5 mb-2">
            <input id="sw-voice" v-model="save.voice" class="form-check-input" type="checkbox"><label class="form-check-label" for="sw-voice">Voix (lecture des consignes)</label>
          </div>
          <div class="form-check form-switch fs-5 mb-2">
            <input id="sw-verse" v-model="save.verseVoice" class="form-check-input" type="checkbox"><label class="form-check-label" for="sw-verse">Voix de synthèse pour les versets du Coran</label>
            <div class="form-text">Si vous préférez une vraie récitation, coupez cette option et récitez vous-même, ou ajoutez des fichiers audio (voir le README).</div>
          </div>
          <div class="voice-check mb-3" role="status" aria-live="polite">
            <template v-if="!voices">Recherche des voix de l'appareil…</template>
            <template v-else-if="!voices.synth">⚠️ Ce navigateur ne sait pas lire à voix haute. Les textes restent affichés à l'écran.</template>
            <template v-else-if="!voices.ar">
              <strong>⚠️ Pas de voix arabe sur cet appareil.</strong>
              Les mots arabes restent affichés avec leur prononciation en lettres latines, mais ils seront lus avec un mauvais accent ou pas du tout.
              Pour en ajouter une (les menus varient selon les appareils) : sur Android, <em>Paramètres › Synthèse vocale › moteur Google › Installer les données vocales › arabe</em> ;
              sur iPhone ou iPad, <em>Réglages › Accessibilité › Contenu énoncé › Voix › Arabe</em>. Puis relancez le jeu.
            </template>
            <template v-else>✅ Voix arabe disponible sur cet appareil.</template>
          </div>
          <div class="form-check form-switch fs-5 mb-3">
            <input id="sw-sound" v-model="save.sound" class="form-check-input" type="checkbox"><label class="form-check-label" for="sw-sound">Effets sonores</label>
          </div>
          <div class="form-check form-switch fs-5 mb-3">
            <input id="sw-unlock" v-model="save.unlockAll" class="form-check-input" type="checkbox"><label class="form-check-label" for="sw-unlock">Débloquer tous les niveaux</label>
          </div>
          <button v-if="!parent.confirm" class="btn-toon orange" @click="parent.confirm = true">Remettre la progression à zéro</button>
          <div v-else>
            <p class="mb-2">Effacer les points, étoiles et autocollants ?</p>
            <button class="btn-toon orange me-2" @click="doReset">Oui, effacer</button>
            <button class="btn-toon" @click="parent.confirm = false">Non</button>
          </div>
          <!-- Marche à suivre complète, même si le bandeau de l'accueil a été écarté (« Plus tard »). -->
          <InstallHelp mode="parent" class="mt-4" />
        </div>
        <div class="text-end mt-3"><button class="btn-toon small" @click="parent.open = false">Fermer</button></div>
      </div>
    </div>
  </div>

  <!-- Pied de page. Pas de lien cliquable : l'enfant ne doit pas pouvoir quitter le jeu. -->
  <footer class="site-footer">
    <p>© 2026 DimAtlas Digital Solutions · dimatlas.com</p>
    <p>Auteur : NACIME &amp; LILA</p>
    <p class="site-footer-tag">Little Heroes Academy · Arabe, anglais, islam — sans publicité, respectueux de ta vie privée</p>
  </footer>
</template>
