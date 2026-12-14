// Sauvegarde de la progression dans le navigateur (localStorage).
// Aucune donnée ne quitte l'appareil.
import { reactive, watch } from 'vue'

const KEY = 'little-heroes-academy-v1'
// `installLater` : le bandeau « Installer l'application » a été écarté (« Plus tard »).
// `adminPin` : empreinte du code PIN admin (réglages › partage), jamais le code en clair.
// `layout` : version de l'ordre des niveaux. Les étoiles sont rangées par place (« arabe-5 ») :
// quand un niveau est inséré, on décale les étoiles des niveaux qui suivent (voir `migrate`).
const LAYOUT = 2
const defaults = () => ({ points: 0, stars: {}, voice: true, verseVoice: true, sound: true, unlockAll: false, installLater: false, adminPin: '', layout: LAYOUT })

// Layout 2 : « Les petites voyelles » arrive en 6e place du monde Arabe ; « Je lis des mots » 1 à 4
// passent de arabe-5…8 à arabe-6…9.
export function migrate(s) {
  if ((s.layout || 1) < 2) {
    const stars = {}
    for (const [k, v] of Object.entries(s.stars || {})) {
      const m = k.match(/^arabe-(\d+)$/)
      stars[m && Number(m[1]) >= 5 ? `arabe-${Number(m[1]) + 1}` : k] = v
    }
    s.stars = stars
  }
  s.layout = LAYOUT
  return s
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return migrate({ ...defaults(), layout: 1, ...JSON.parse(raw) })
  } catch (e) { /* stockage indisponible : on joue sans sauvegarde */ }
  return defaults()
}

export const save = reactive(load())

watch(save, () => {
  try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) { /* ignore */ }
}, { deep: true })

// Remise à zéro de la progression : le code PIN admin est gardé (ce n'est pas une progression).
export function resetSave() {
  Object.assign(save, { ...defaults(), adminPin: save.adminPin })
}
