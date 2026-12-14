// Réglages : « À propos » (version) pour tous, QR code de partage derrière un code PIN admin.
import { test, expect } from './fixtures.js'
import { readFileSync } from 'node:fs'

const version = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

test('à propos affiche la version du jeu', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: /Réglages/ }).click()
  await page.getByRole('button', { name: /À propos/ }).click()
  await expect(page.locator('.about-version')).toContainText(`Version ${version}`)
  await page.getByRole('button', { name: 'Fermer' }).click()
  await expect(page.locator('.settings')).toHaveCount(0)
})

test('le QR code n\'apparaît qu\'avec le code admin', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: /Réglages/ }).click()
  await page.getByRole('button', { name: /Partager le jeu/ }).click()
  await expect(page.locator('.qr svg')).toHaveCount(0)

  // Première fois : on choisit le code (deux fois le même).
  await page.locator('#admin-pin').fill('2580')
  await page.locator('#admin-pin2').fill('9999')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('alert')).toContainText('pas identiques')
  await expect(page.locator('.qr svg')).toHaveCount(0)
  await page.locator('#admin-pin2').fill('2580')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.locator('.qr svg')).toBeVisible()
  await expect(page.locator('.qr-url')).toContainText(/\?invite=[A-Z2-9]{4}$/)

  // Le code n'est jamais gardé en clair.
  const stocke = await page.evaluate(() => localStorage.getItem('little-heroes-academy-v1'))
  expect(stocke).not.toContain('2580')

  // Ensuite, un mauvais code ne montre rien ; le bon, si.
  await page.getByRole('button', { name: /Retour/ }).click()
  await page.getByRole('button', { name: /Partager le jeu/ }).click()
  await expect(page.locator('#admin-pin2')).toHaveCount(0)
  await page.locator('#admin-pin').fill('1111')
  await page.getByRole('button', { name: 'Entrer' }).click()
  await expect(page.getByRole('alert')).toContainText('Code incorrect')
  await expect(page.locator('.qr svg')).toHaveCount(0)
  await page.locator('#admin-pin').fill('2580')
  await page.getByRole('button', { name: 'Entrer' }).click()
  await expect(page.locator('.qr svg')).toBeVisible()
})
