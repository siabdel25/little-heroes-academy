// Partage du jeu par QR code (réglages, réservé à l'admin).
//
// Le QR contient l'adresse du jeu suivie d'un petit code d'invitation (`?invite=K7P2`) qui change
// tous les 3 jours. Ce n'est PAS une protection : le jeu n'a pas de serveur, un ancien QR ouvre
// toujours le jeu. Le code sert seulement à montrer qu'un QR est récent.
//
// Le code PIN admin est propre à l'appareil : il est gardé dans localStorage sous forme d'empreinte
// (jamais en clair). C'est un verrou contre les enfants, pas un coffre-fort.

export const PERIOD_DAYS = 3
const DAY = 86400000
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // sans 0/O ni 1/I/L, faciles à confondre

// Empreinte FNV-1a 32 bits : courte, stable, sans dépendance.
export function hash(text) {
  let h = 0x811c9dc5
  for (const ch of text) {
    h ^= ch.codePointAt(0)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

// Numéro du jour, selon le calendrier de l'appareil (le code change à minuit, heure locale).
const dayNumber = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)

// Période de 3 jours en cours : numéro, premier et dernier jour (dates locales).
export function period(now = new Date()) {
  const n = Math.floor(dayNumber(now) / PERIOD_DAYS)
  const first = new Date(n * PERIOD_DAYS * DAY)
  const start = new Date(first.getUTCFullYear(), first.getUTCMonth(), first.getUTCDate())
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + PERIOD_DAYS - 1)
  return { n, start, end }
}

// Code d'invitation de 4 caractères, le même sur tous les appareils pendant une période.
export function inviteCode(n) {
  let h = hash('little-heroes-' + n)
  let code = ''
  for (let i = 0; i < 4; i++) { code += ALPHABET[h % ALPHABET.length]; h = Math.floor(h / ALPHABET.length) }
  return code
}

// Adresse du jeu (sans ancien `?invite=` ni ancre) + code de la période.
export function shareUrl(location, n) {
  return `${location.origin}${location.pathname}?invite=${inviteCode(n)}`
}

// ---------- Code PIN admin ----------
export const pinHash = pin => 'v1:' + hash('lha-admin:' + pin).toString(36)
export const validPin = pin => /^\d{4,6}$/.test(pin)
