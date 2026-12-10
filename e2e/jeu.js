// Joueur automatique : joue un niveau de bout en bout comme un enfant qui tâtonne
// (il essaie les réponses jusqu'à trouver, sans jamais être bloqué).
import { expect } from '@playwright/test'

export const SAVE_KEY = 'little-heroes-academy-v1'

export const MONDES = {
  arabe: { bouton: /Arabe · avec Nour/ },
  anglais: { bouton: /Anglais · avec Leo/ },
  islam: { bouton: /Islam · avec Hakim/ },
}

// Débloque tous les niveaux avant le chargement de la page (comme dans l'espace parent),
// sans écraser une sauvegarde déjà faite pendant le test.
export async function debloquerTout(page) {
  await page.addInitScript(key => {
    try { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ unlockAll: true })) } catch (e) { /* ignore */ }
  }, SAVE_KEY)
}

export async function ouvrirNiveau(page, monde, index) {
  await page.goto('/')
  await page.getByRole('button', { name: MONDES[monde].bouton }).click()
  await page.locator('.level-node').nth(index).click()
}

export async function lireSauvegarde(page) {
  return JSON.parse(await page.evaluate(k => localStorage.getItem(k), SAVE_KEY) || '{}')
}

// ---------- Épreuves ----------

// Quiz ou ami à aider : répond à chaque question, en essayant les choix dans l'ordre.
// Vérifie au passage que chaque mauvaise réponse affiche « Presque ! Essaie encore ! ».
async function jouerQuestions(page) {
  return page.evaluate(async () => {
    const tick = ms => new Promise(r => setTimeout(r, ms))
    const bouton = re => [...document.querySelectorAll('button')].find(b => re.test(b.textContent) && !b.disabled)
    const res = { questions: 0, essaisRates: 0, problemes: [] }
    for (let n = 0; n < 12; n++) {
      let resolu = false
      for (const b of document.querySelectorAll('.qcard .choice')) {
        if (b.disabled) continue
        b.click(); await tick(40)
        if (document.querySelector('.qcard .bravo')) { resolu = true; break }
        const retry = document.querySelector('.qcard .retry')
        if (retry && /Presque ! Essaie encore !/.test(retry.textContent)) res.essaisRates++
        else res.problemes.push('mauvaise réponse sans « Presque ! Essaie encore ! »')
      }
      if (!resolu) { res.problemes.push('question impossible à résoudre'); break }
      res.questions++
      const suite = bouton(/Suivant ➜|Terminer ➜/)
      if (!suite) { res.problemes.push('pas de bouton pour continuer'); break }
      const derniere = /Terminer/.test(suite.textContent)
      suite.click(); await tick(60)
      if (derniere) break
    }
    return res
  })
}

// Association : touche une carte jaune, puis essaie les cartes bleues jusqu'à la bonne.
async function jouerAssociation(page) {
  return page.evaluate(async () => {
    const tick = ms => new Promise(r => setTimeout(r, ms))
    const jaunes = [...document.querySelectorAll('.btn-toon.match.yellow')]
    const bleues = () => [...document.querySelectorAll('.btn-toon.match.cyan')]
    const res = { paires: jaunes.length, reliees: 0, problemes: [] }
    for (const j of jaunes) {
      for (let k = 0; k < bleues().length && !j.disabled; k++) {
        j.click(); await tick(30)
        const b = bleues()[k]
        if (b.disabled) continue
        b.click(); await tick(60)
        if (j.disabled) res.reliees++
      }
    }
    const fin = [...document.querySelectorAll('button')].find(b => /Terminer ➜/.test(b.textContent))
    if (!fin) res.problemes.push('association non terminée')
    else fin.click()
    return res
  })
}

// Étape « J'apprends » : feuillette toutes les cartes, puis « On joue ! ».
async function jouerCartes(page) {
  return page.evaluate(async () => {
    const tick = ms => new Promise(r => setTimeout(r, ms))
    const bouton = t => [...document.querySelectorAll('button')].find(b => b.textContent.includes(t))
    let cartes = 1
    while (bouton('Suivant ➜')) { bouton('Suivant ➜').click(); cartes++; await tick(30) }
    bouton('On joue').click()
    return { cartes, problemes: [] }
  })
}

// Ami à aider des niveaux de lecture : reconstruit chaque mot lettre par lettre.
async function jouerMots(page) {
  return page.evaluate(async () => {
    const tick = ms => new Promise(r => setTimeout(r, ms))
    const longueur = () => document.querySelector('.built').textContent.trim().length
    const res = { mots: 0, problemes: [] }
    for (let n = 0; n < 8; n++) {
      for (let garde = 0; garde < 40 && !document.querySelector('.q-feedback .bravo'); garde++) {
        const avant = longueur()
        for (const t of document.querySelectorAll('.letter-tile')) {
          if (t.disabled) continue
          t.click(); await tick(30)
          if (longueur() > avant || document.querySelector('.q-feedback .bravo')) break
        }
      }
      if (!document.querySelector('.q-feedback .bravo')) { res.problemes.push('mot non reconstruit'); break }
      const suite = [...document.querySelectorAll('button')].find(b => /Suivant ➜|Terminer ➜/.test(b.textContent))
      const dernier = /Terminer/.test(suite.textContent)
      res.mots++
      suite.click(); await tick(60)
      if (dernier) break
    }
    return res
  })
}

// ---------- Carte au trésor ----------

const BOUTON = { haut: 'Haut', bas: 'Bas', gauche: 'Gauche', droite: 'Droite' }
const DIRS = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }

async function lireCarte(page) {
  return page.evaluate(() => {
    const cases = [...document.querySelectorAll('.maze .tile')]
    const L = 9
    const grille = []
    let heros = null
    cases.forEach((el, i) => {
      const x = i % L, y = Math.floor(i / L)
      ;(grille[y] ??= [])[x] = el.classList.contains('wall') ? '#' : el.classList.contains('goal') ? 'G' : el.textContent.includes('🚪') ? 'P' : '.'
      if (el.querySelector('.hero')) heros = [x, y]
    })
    const overlay = document.querySelector('.overlay')
    return {
      grille, heros,
      porte: !!overlay && /énigme/.test(overlay.textContent),
      boussole: !!overlay && /boussole/.test(overlay.textContent),
      fini: [...document.querySelectorAll('button')].some(b => /Terminer ➜/.test(b.textContent)),
      clesManquantes: document.querySelectorAll('.keys .dim').length,
    }
  })
}

// Prochain pas : vers la porte la plus proche ; le trésor (fermé) est interdit tant qu'il reste une porte.
function prochainPas({ grille, heros }) {
  const cible = grille.flat().includes('P') ? 'P' : 'G'
  const prev = new Map([[heros.join(','), null]])
  const file = [heros]
  let but = null
  while (file.length) {
    const [x, y] = file.shift()
    if (grille[y][x] === cible) { but = [x, y]; break }
    for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
      const nx = x + dx, ny = y + dy
      const c = grille[ny] && grille[ny][nx]
      if (!c || c === '#' || prev.has(`${nx},${ny}`)) continue
      if (c === 'G' && cible !== 'G') continue
      prev.set(`${nx},${ny}`, { de: [x, y], dir })
      file.push([nx, ny])
    }
  }
  if (!but) return null
  let cur = but, dir = null
  while (prev.get(cur.join(','))) { const p = prev.get(cur.join(',')); dir = p.dir; cur = p.de }
  return dir
}

async function ouvrirPorte(page) {
  const res = await page.evaluate(async () => {
    const tick = ms => new Promise(r => setTimeout(r, ms))
    for (const b of document.querySelectorAll('.overlay .qcard .choice')) {
      if (b.disabled) continue
      b.click(); await tick(40)
      if (document.querySelector('.overlay .qcard .bravo')) return true
    }
    return false
  })
  expect(res, 'énigme de la porte résolue').toBe(true)
  await page.getByRole('button', { name: /Ouvrir la porte/ }).click()
}

async function repondreBoussole(page) {
  for (const d of ['up', 'down', 'left', 'right']) {
    await page.locator(`.overlay [aria-label="${d}"]`).click()
    if (await page.locator('.overlay').count() === 0) return
  }
  throw new Error('la boussole n\'accepte aucune flèche')
}

async function jouerCarte(page) {
  const res = { pas: 0, portes: 0, boussoles: 0, problemes: [] }
  for (let i = 0; i < 300; i++) {
    const etat = await lireCarte(page)
    if (etat.fini) break
    if (etat.porte) { await ouvrirPorte(page); res.portes++; continue }
    if (etat.boussole) { await repondreBoussole(page); res.boussoles++; continue }
    const dir = prochainPas(etat)
    if (!dir) { res.problemes.push('plus de chemin vers la prochaine porte ou le trésor'); break }
    await page.getByRole('button', { name: BOUTON[dir], exact: true }).click()
    res.pas++
  }
  const fin = await lireCarte(page)
  if (!fin.fini) res.problemes.push('trésor non atteint')
  if (fin.clesManquantes) res.problemes.push(`il manque ${fin.clesManquantes} clé(s) au trésor`)
  if (res.portes !== 3) res.problemes.push(`${res.portes} porte(s) ouverte(s) au lieu de 3`)
  if (fin.fini) await page.getByRole('button', { name: /Terminer ➜/ }).click()
  return res
}

// ---------- Niveau entier ----------

// Quelle épreuve est affichée ? (null tant que la page n'a pas fini de changer)
const detecter = () => {
  const q = s => document.querySelector(s)
  if (q('.learn')) return 'learn'
  if (q('.maze-wrap')) return 'maze'
  if (q('.letter-tiles')) return 'builder'
  if (q('.qcard')) return q('.boss') ? 'boss' : 'quiz'
  if (q('.btn-toon.match')) return 'match'
  if (/Bravo, petit héros/.test(document.body.innerText)) return 'result'
  if ([...document.querySelectorAll('button')].some(b => /Continuer ➜/.test(b.textContent))) return 'between'
  return null
}

// Joue toutes les épreuves du niveau ouvert. Renvoie la liste des épreuves rencontrées.
export async function jouerNiveau(page) {
  const epreuves = []
  for (let garde = 0; garde < 14; garde++) {
    const genre = await (await page.waitForFunction(detecter)).jsonValue()
    if (genre === 'result') return epreuves
    if (genre === 'between') { await page.getByRole('button', { name: /Continuer ➜/ }).click(); continue }

    epreuves.push(genre)
    let res
    if (genre === 'learn') {
      res = await jouerCartes(page)
      expect(res.cartes, 'cartes « J\'apprends »').toBeGreaterThan(0)
    } else if (genre === 'quiz' || genre === 'boss') {
      // L'épreuve peut avoir été quittée par le bouton « Terminer » ; on note combien de questions
      // ont été jouées avant de passer à la suivante, plutôt que de deviner.
      res = await jouerQuestions(page)
      expect(res.questions, `questions jouées dans l'épreuve ${genre}`).toBeGreaterThan(0)
    } else if (genre === 'match') {
      res = await jouerAssociation(page)
      expect(res.reliees, 'paires reliées').toBe(5)
    } else if (genre === 'builder') {
      res = await jouerMots(page)
      expect(res.mots, 'mots reconstruits').toBe(4)
    } else if (genre === 'maze') {
      res = await jouerCarte(page)
    }
    expect(res.problemes, `problèmes dans l'épreuve ${genre}`).toEqual([])
  }
  throw new Error('le niveau ne se termine pas (trop d\'épreuves enchaînées)')
}
