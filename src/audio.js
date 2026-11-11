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
// 1) voix de la page Claude si elle est proposée, 2) sinon Web Speech API du navigateur.
let claudeTts = null
function initClaudeTts() {
  try {
    const p = window.claude && window.claude.use && window.claude.use('tts')
    if (p && p.then) p.then(t => { if (t) claudeTts = t }).catch(() => {})
  } catch (e) { /* pas de voix Claude ici */ }
}
initClaudeTts()
window.addEventListener('load', initClaudeTts)

const LOCALES = { fr: 'fr-FR', ar: 'ar-SA', en: 'en-GB' }

function webSpeech(lines) {
  return new Promise(resolve => {
    const s = window.speechSynthesis
    if (!s) return resolve()
    const voices = s.getVoices()
    lines.forEach((l, i) => {
      const u = new SpeechSynthesisUtterance(l.text)
      u.lang = LOCALES[l.lang] || 'fr-FR'
      const v = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(l.lang))
      if (v) u.voice = v
      u.rate = l.quran ? 0.7 : l.lang === 'fr' ? 0.95 : 0.8
      if (i === lines.length - 1) { u.onend = resolve; u.onerror = resolve }
      s.speak(u)
    })
  })
}

async function tts(lines) {
  if (claudeTts) {
    try {
      await claudeTts.speak(lines.map(l => ({ text: l.text, language: l.lang, rate: l.quran ? 0.75 : l.lang === 'fr' ? 1 : 0.85 })))
      return
    } catch (e) {
      if (e && e.code === 'not_granted') claudeTts = null
      else return
    }
  }
  try { await webSpeech(lines) } catch (e) { /* pas de voix : le texte reste à l'écran */ }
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
  try { claudeTts && claudeTts.stop() } catch (e) { /* ignore */ }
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
  stopSpeaking()
  const my = token
  let batch = []
  const flush = async () => { if (batch.length) { const b = batch; batch = []; await tts(b) } }
  for (const l of lines) {
    if (!l.file) { batch.push(l); continue }
    await flush()
    if (my !== token) return
    const played = await playFile(l.file)
    if (my !== token) return
    if (!played && (!l.quran || save.verseVoice)) batch.push(l)
  }
  if (my === token) await flush()
}
