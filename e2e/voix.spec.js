// Espace parent : indique s'il manque une voix arabe sur l'appareil. L'enfant n'en voit rien.
import { test, expect } from './fixtures.js'

// Remplace la liste des voix du navigateur avant le chargement du jeu.
async function voixDeLAppareil(page, langues) {
  await page.addInitScript(l => {
    const liste = l.map(lang => ({ lang, name: 'Voix ' + lang, default: false, localService: true, voiceURI: lang }))
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => liste
  }, langues)
}

async function entrerEspaceParent(page) {
  await page.goto('./')
  await page.getByRole('button', { name: /Espace parent/ }).click()
  const [a, b] = (await page.locator('label[for="pcode"]').innerText()).match(/\d+/g).map(Number)
  await page.locator('#pcode').fill(String(a * b))
  await page.getByRole('button', { name: 'Entrer' }).click()
}

test('sans voix arabe, le parent est prévenu, pas l\'enfant', async ({ page }) => {
  await voixDeLAppareil(page, ['fr-FR', 'en-GB'])
  await page.goto('./')
  await expect(page.getByText(/Pas de voix arabe/)).toHaveCount(0)
  await entrerEspaceParent(page)
  await expect(page.locator('.voice-check')).toContainText('Pas de voix arabe sur cet appareil')
})

test('avec une voix arabe, le parent voit qu\'elle est disponible', async ({ page }) => {
  await voixDeLAppareil(page, ['fr-FR', 'ar-SA'])
  await entrerEspaceParent(page)
  await expect(page.locator('.voice-check')).toContainText('Voix arabe disponible')
})
