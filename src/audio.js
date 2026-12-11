// Sons cartoon (fabriqués avec Web Audio, aucun fichier à charger) + voix.
import { save } from './store.js'

let ctx = null
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
function tone(freq, start, dur, type = 'triangle', vol = 0.18) {
  const a = ac()
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.value = freq
  const t = a.currentTime + start
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}
function play(notes) {
  if (!save.sound) return
  try { notes.forEach(n => tone(...n)) } catch (e) { /* son refusé : on continue sans */ }
}

export const sfx = {
  click: () => play([[660, 0, 0.08, 'square', 0.08]]),
  ok: () => play([[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.2]]),
  retry: () => play([[330, 0, 0.12, 'sine', 0.15], [294, 0.1, 0.18, 'sine', 0.15]]),
  step: () => play([[440, 0, 0.05, 'square', 0.05]]),
  bump: () => play([[150, 0, 0.1, 'sine', 0.2]]),
  coin: () => play([[988, 0, 0.08, 'square', 0.1], [1319, 0.08, 0.2, 'square', 0.1]]),
  door: () => play([[392, 0, 0.1], [523, 0.1, 0.1], [659, 0.2, 0.1], [784, 0.3, 0.25]]),
  win: () => play([[523, 0, 0.15], [659, 0.15, 0.15], [784, 0.3, 0.15], [1047, 0.45, 0.4], [784, 0.6, 0.15], [1047, 0.75, 0.5]]),
}

// ---------- Voix ----------
// Voix de synthèse du navigateur (Web Speech API). Sans voix sur l'appareil, le texte reste affiché.
const LOCALES = { fr: 'fr-FR', ar: 'ar-SA', en: 'en-GB' }

// Première voix de la langue demandée ('ar', 'fr', 'en'). Les appareils écrivent « ar-SA », « ar_EG » ou « AR ».
export function findVoice(voices, lang) {
  return (voices || []).find(v => v && v.lang && v.lang.toLowerCase().startsWith(lang)) || null
}

/**
 * Bilan des voix de l'appareil, pour l'espace parent (jamais montré à l'enfant).
 * Résout toujours : { synth } dit si le navigateur sait lire à voix haute, puis une clé par langue.
 * Les voix peuvent arriver après le chargement de la page (Android) : on attend un peu.
 */
export function voiceReport(waitMs = 1500) {
  return new Promise(resolve => {
    const s = typeof window !== 'undefined' && window.speechSynthesis
    if (!s) return resolve({ synth: false, fr: false, ar: false, en: false })
    let done = false
    const finish = () => {
      if (done) return
      done = true
      let voices = []
      try { voices = s.getVoices() } catch (e) { /* aucune voix lisible */ }
      resolve({ synth: true, fr: !!findVoice(voices, 'fr'), ar: !!findVoice(voices, 'ar'), en: !!findVoice(voices, 'en') })
    }
    try { if (s.getVoices().length) return finish() } catch (e) { return finish() }
    if (s.addEventListener) s.addEventListener('voiceschanged', finish, { once: true })
    setTimeout(finish, waitMs)
  })
}

// `encoreVoulu()` dit si cette lecture est toujours demandée : pendant l'attente des voix,
// l'enfant a pu répondre, et une autre voix a remplacé celle-ci.
function webSpeech(lines, encoreVoulu) {
  return new Promise(resolve => {
    const s = window.speechSynthesis
    if (!s) return resolve()
    // Certains navigateurs (Chrome sur Android) chargent les voix progressivement :
    // on attend un court instant si la liste est vide, sans bloquer le jeu.
    let voices = s.getVoices()
    const start = () => {
      if (!encoreVoulu()) return resolve()
      voices = s.getVoices()
      lines.forEach((l, i) => {
        const u = new SpeechSynthesisUtterance(l.text)
        u.lang = LOCALES[l.lang] || 'fr-FR'
        const v = findVoice(voices, l.lang)
        if (v) u.voice = v
        u.rate = l.quran ? 0.7 : l.lang === 'fr' ? 0.95 : 0.8
        if (i === lines.length - 1) { u.onend = resolve; u.onerror = resolve }
        s.speak(u)
      })
    }
    if (voices.length || !s.addEventListener) return start()
    let done = false
    const go = () => { if (!done) { done = true; start() } }
    s.addEventListener('voiceschanged', go, { once: true })
    setTimeout(go, 800)
  })
}

// Résout toujours (jamais de rejet) : une voix absente ne doit pas bloquer le jeu.
async function tts(lines, encoreVoulu) {
  try { await webSpeech(lines, encoreVoulu) } catch (e) { /* pas de voix : le texte reste à l'écran */ }
}

// Fichiers audio (récitation des versets) : audio/SSSVVV.mp3. Absent → on retient et on n'insiste pas.
const missing = new Set()
let current = null
function playFile(url) {
  return new Promise(resolve => {
    if (missing.has(url)) return resolve(false)
    try {
      const a = new Audio(url)
      current = a
      a.onended = () => resolve(true)
      a.onerror = () => { missing.add(url); resolve(false) }
      a.play().catch(() => resolve(false))
    } catch (e) { resolve(false) }
  })
}

let token = 0
export function stopSpeaking() {
  token++
  try { current && current.pause() } catch (e) { /* ignore */ }
  current = null
  try { window.speechSynthesis && window.speechSynthesis.cancel() } catch (e) { /* ignore */ }
}

/**
 * speak([{ text, lang }]) — lang : 'fr', 'ar' ou 'en'.
 * Une ligne avec `file` joue d'abord ce fichier ; s'il manque, la voix de synthèse prend le relais
 * (sauf pour les versets si le parent a coupé « voix de synthèse pour les versets »).
 */
export async function speak(lines) {
  if (!lines) return
  if (!Array.isArray(lines)) lines = [lines]
  lines = lines.filter(l => l && l.text)
  if (!save.voice || !lines.length) return
  // Chaque nouvelle demande remplace la précédente : la consigne de la question précédente
  // ne doit jamais être lue après la révélation de la bonne réponse.
  stopSpeaking()
  const my = token
  let batch = []
  const cdn = () => my === token
  // `flush` s'interrompt dès qu'une autre voix est demandée (réponse, bouton, changement d'écran).
  const flush = async () => {
    if (!batch.length || !cdn()) return
    const b = batch
    batch = []
    await tts(b, cdn)
  }
  for (const l of lines) {
    if (!cdn()) return
    if (!l.file) { batch.push(l); continue }
    await flush()
    if (!cdn()) return
    const played = await playFile(l.file)
    if (!cdn()) return
    if (!played && (!l.quran || save.verseVoice)) batch.push(l)
  }
  await flush()
}
