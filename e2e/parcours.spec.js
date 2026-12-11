// Parcours complets : un niveau de chaque monde (quiz, association, carte avec recherche de chemin, ami à aider),
// plus les niveaux qui ont une étape « J'apprends » ou la reconstruction de mots.
// `E2E_ALL=1 npm run test:e2e` joue les 20 niveaux.
import { test, expect } from './fixtures.js'
import { debloquerTout, ouvrirNiveau, jouerNiveau, lireSauvegarde, MONDES } from './jeu.js'

const BASE = ['quiz', 'match', 'maze', 'boss']
const AVEC_CARTES = ['learn', 'quiz', 'match', 'maze', 'boss']
const LECTURE = ['learn', 'quiz', 'match', 'maze', 'builder']

// Épreuves attendues pour chaque niveau (même ordre que dans src/levels.js).
const ATTENDU = {
  arabe: [BASE, BASE, BASE, BASE, BASE, AVEC_CARTES, LECTURE, LECTURE, LECTURE, LECTURE],
  anglais: [BASE, BASE, BASE, BASE, AVEC_CARTES],
  islam: [BASE, AVEC_CARTES, AVEC_CARTES, AVEC_CARTES, AVEC_CARTES],
}

// Par défaut : le premier niveau de chaque monde + un niveau de chaque autre sorte d'épreuve.
const PAR_DEFAUT = { arabe: [0, 5, 6], anglais: [0, 4], islam: [0, 1, 2] }

const niveaux = []
for (const monde of Object.keys(ATTENDU)) {
  const indices = process.env.E2E_ALL ? ATTENDU[monde].map((_, i) => i) : PAR_DEFAUT[monde]
  for (const i of indices) niveaux.push({ monde, i, epreuves: ATTENDU[monde][i] })
}

for (const { monde, i, epreuves } of niveaux) {
  test(`${monde} : niveau ${i + 1} se joue de bout en bout (${epreuves.join(' → ')})`, async ({ page }) => {
    await debloquerTout(page)
    await ouvrirNiveau(page, monde, i)

    expect(await jouerNiveau(page)).toEqual(epreuves)

      await expect(page.getByRole('heading', { name: 'Bravo, petit héros !' })).toBeVisible()
    // Le quiz affiche 5 questions ; l'ami peut en poser 4 ou 5 selon le niveau (voir jeu.js).
    const sauvegarde = await lireSauvegarde(page)
    expect(sauvegarde.stars[`${monde}-${i}`], 'étoiles enregistrées').toBeGreaterThanOrEqual(1)
    expect(sauvegarde.points, 'points enregistrés').toBeGreaterThan(50)   // au moins le +50 du niveau
  })
}

test('un niveau terminé débloque le suivant, et la progression survit au rechargement', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: MONDES.anglais.bouton }).click()
  const niveau = n => page.locator('.level-node').nth(n)

  await expect(niveau(0)).not.toHaveClass(/locked/)
  await expect(niveau(1)).toHaveClass(/locked/)

  await niveau(0).click()
  await jouerNiveau(page)
  await page.getByRole('button', { name: /Les niveaux/ }).click()
  await expect(niveau(1)).not.toHaveClass(/locked/)
  await expect(niveau(2)).toHaveClass(/locked/)

  await page.reload()
  await page.getByRole('button', { name: MONDES.anglais.bouton }).click()
  await expect(niveau(1)).not.toHaveClass(/locked/)
  expect((await lireSauvegarde(page)).stars['anglais-0']).toBeGreaterThanOrEqual(1)
})

test('ton positif : une mauvaise réponse dit « Presque ! Essaie encore ! », jamais « perdu »', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: MONDES.anglais.bouton }).click()
  await page.locator('.level-node').first().click()

  // On se trompe exprès : on clique chaque choix jusqu'à voir au moins une mauvaise réponse.
  let vu = false
  for (let q = 0; q < 5 && !vu; q++) {
    const choix = page.locator('.qcard .choice')
    for (let c = 0; c < 3; c++) {
      if (!(await choix.nth(c).isEnabled())) continue
      await choix.nth(c).click()
      if (await page.locator('.qcard .retry').count()) {
        vu = true
        await expect(page.locator('.qcard .retry')).toHaveText(/Presque ! Essaie encore !/)
        break
      }
      if (await page.locator('.qcard .bravo').count()) break
    }
    if (!vu) await page.getByRole('button', { name: /Suivant ➜/ }).click()
  }
  expect(vu, 'au moins une mauvaise réponse rencontrée').toBe(true)
  await expect(page.locator('body')).not.toContainText(/perdu|game over|raté|échec/i)
})
