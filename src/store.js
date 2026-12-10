// Sauvegarde de la progression dans le navigateur (localStorage).
// Aucune donnée ne quitte l'appareil.
import { reactive, watch } from 'vue'

const KEY = 'little-heroes-academy-v1'
// `installLater` : le bandeau « Installer l'application » a été écarté (« Plus tard »).
const defaults = () => ({ points: 0, stars: {}, voice: true, verseVoice: true, sound: true, unlockAll: false, installLater: false })

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...defaults(), ...JSON.parse(raw) }
  } catch (e) { /* stockage indisponible : on joue sans sauvegarde */ }
  return defaults()
}

export const save = reactive(load())

watch(save, () => {
  try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) { /* ignore */ }
}, { deep: true })

export function resetSave() {
  Object.assign(save, defaults())
}
