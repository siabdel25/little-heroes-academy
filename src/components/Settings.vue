<script setup>
// Réglages : « Partager le jeu » (QR code, réservé à l'admin) et « À propos » (version).
import { ref, reactive, computed } from 'vue'
import QRCode from 'qrcode'
import { save } from '../store.js'
import { period, inviteCode, shareUrl, pinHash, validPin } from '../share.js'

const emit = defineEmits(['close'])

// Remplies par Vite au moment du build (voir vite.config.js).
const version = __APP_VERSION__
const buildDate = new Date(__BUILD_DATE__).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

const view = ref('menu') // menu | pin | share | about
const pin = reactive({ input: '', again: '', error: '', changing: false })
const creating = computed(() => !save.adminPin || pin.changing)

function openShare() {
  Object.assign(pin, { input: '', again: '', error: '', changing: false })
  view.value = 'pin'
}
function submitPin() {
  if (creating.value) {
    if (!validPin(pin.input)) { pin.error = 'Le code doit avoir 4 à 6 chiffres.'; return }
    if (pin.input !== pin.again) { pin.error = 'Les deux codes ne sont pas identiques.'; pin.again = ''; return }
    save.adminPin = pinHash(pin.input)
  } else if (pinHash(pin.input) !== save.adminPin) {
    pin.error = 'Code incorrect.'; pin.input = ''; return
  }
  showShare()
}
function changePin() {
  Object.assign(pin, { input: '', again: '', error: '', changing: true })
  view.value = 'pin'
}

const share = reactive({ url: '', code: '', from: '', to: '', svg: '', copied: false })
const fmt = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
async function showShare() {
  const p = period()
  share.url = shareUrl(window.location, p.n)
  share.code = inviteCode(p.n)
  share.from = fmt(p.start)
  share.to = fmt(p.end)
  share.copied = false
  // QR dessiné sur l'appareil, sans aucun appel extérieur.
  share.svg = await QRCode.toString(share.url, { type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#2b2140', light: '#ffffff' } })
  view.value = 'share'
}
async function copyLink() {
  try { await navigator.clipboard.writeText(share.url); share.copied = true } catch (e) { share.copied = false }
}
const canShare = typeof navigator !== 'undefined' && !!navigator.share
function shareLink() {
  navigator.share({ title: 'Little Heroes Academy', text: 'Le jeu pour apprendre l\'arabe, l\'anglais et l\'islam', url: share.url }).catch(() => {})
}
</script>

<template>
  <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="settings-title">
    <div class="panel settings" style="max-width:460px">
      <!-- MENU -->
      <template v-if="view === 'menu'">
        <h2 id="settings-title" class="h4 fw-bold mb-3">⚙️ Réglages</h2>
        <div class="d-grid gap-3">
          <button class="btn-toon cyan" @click="openShare">📱 Partager le jeu <small>(admin)</small></button>
          <button class="btn-toon yellow" @click="view = 'about'">ℹ️ À propos</button>
        </div>
      </template>

      <!-- CODE PIN ADMIN -->
      <template v-else-if="view === 'pin'">
        <h2 id="settings-title" class="h4 fw-bold">🔒 Code admin</h2>
        <form @submit.prevent="submitPin">
          <p v-if="creating" class="mb-2">
            {{ pin.changing ? 'Choisissez un nouveau code' : 'Première fois : choisissez un code' }} de 4 à 6 chiffres.
            Il sera demandé pour afficher le QR code sur cet appareil.
          </p>
          <label class="form-label" for="admin-pin">{{ creating ? 'Nouveau code' : 'Code admin' }}</label>
          <input id="admin-pin" v-model="pin.input" class="form-control form-control-lg mb-2" type="password"
            inputmode="numeric" maxlength="6" autocomplete="off">
          <template v-if="creating">
            <label class="form-label" for="admin-pin2">Le même code, encore une fois</label>
            <input id="admin-pin2" v-model="pin.again" class="form-control form-control-lg mb-2" type="password"
              inputmode="numeric" maxlength="6" autocomplete="off">
          </template>
          <p v-if="pin.error" class="pin-error mb-2" role="alert">{{ pin.error }}</p>
          <button class="btn-toon green" type="submit">{{ creating ? 'Enregistrer' : 'Entrer' }}</button>
        </form>
      </template>

      <!-- QR CODE DE PARTAGE -->
      <template v-else-if="view === 'share'">
        <h2 id="settings-title" class="h4 fw-bold">📱 Partager le jeu</h2>
        <p class="mb-2">Faites scanner ce QR code avec l'appareil photo d'un téléphone ou d'une tablette.</p>
        <div class="qr" role="img" :aria-label="'QR code vers ' + share.url" v-html="share.svg"></div>
        <p class="text-center fw-bold mb-1">Code de la période : <span class="qr-code">{{ share.code }}</span></p>
        <p class="text-center small mb-2">Valable du {{ share.from }} au {{ share.to }}.<br>Un nouveau QR code apparaît tous les 3 jours.</p>
        <p class="qr-url small">{{ share.url }}</p>
        <div class="d-flex flex-wrap gap-2 justify-content-center">
          <button class="btn-toon small" @click="copyLink">{{ share.copied ? '✅ Lien copié' : '📋 Copier le lien' }}</button>
          <button v-if="canShare" class="btn-toon small" @click="shareLink">📤 Envoyer</button>
          <button class="btn-toon small" @click="changePin">🔑 Changer le code admin</button>
        </div>
        <p class="form-text mt-2">Un ancien QR code ouvre toujours le jeu : le changement montre seulement que le lien est récent.</p>
      </template>

      <!-- À PROPOS -->
      <template v-else-if="view === 'about'">
        <h2 id="settings-title" class="h4 fw-bold">ℹ️ À propos</h2>
        <p class="mb-1"><strong>Little Heroes Academy</strong></p>
        <p class="about-version mb-2">Version {{ version }} <span class="small">· mise à jour du {{ buildDate }}</span></p>
        <p class="mb-2">Jeu pour apprendre l'arabe, l'anglais et les bases de l'islam, de 6 à 10 ans.</p>
        <p class="mb-2">Sans publicité, sans compte, sans traqueur : la progression reste sur cet appareil.</p>
        <p class="mb-0 small">© 2026 DimAtlas Digital Solutions · Auteur : NACIME &amp; LILA</p>
      </template>

      <div class="d-flex justify-content-between mt-3">
        <button v-if="view !== 'menu'" class="btn-toon small" @click="view = 'menu'">← Retour</button>
        <span v-else></span>
        <button class="btn-toon small" @click="emit('close')">Fermer</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings .btn-toon.small { min-height: 48px; }
.qr { width: min(260px, 100%); margin: 0 auto 10px; background: #fff; border-radius: 14px; padding: 6px; }
.qr :deep(svg) { display: block; width: 100%; height: auto; }
.qr-code { letter-spacing: .15em; font-size: 1.2rem; }
.qr-url { word-break: break-all; text-align: center; color: #555; }
.pin-error { color: #a4161a; font-weight: 700; }
.about-version { font-size: 1.15rem; font-weight: 800; }
</style>
