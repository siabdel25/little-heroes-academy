// PWA : le jeu s'installe sur l'écran d'accueil et se relance sans réseau après la première visite.
// Ouvrir ces tests avec les tests de parcours : `npm run test:e2e`.
import { test, expect } from './fixtures.js'

// Attend que le service worker installe tout le jeu dans le cache.
async function attendreHorsLigne(page) {
  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false
    const reg = await navigator.serviceWorker.getRegistration()
    return Boolean(reg && reg.active)
  }, null, { timeout: 20_000 })
  // Le premier chargement met en cache juste après : on attend que le cache contienne le HTML.
  await page.waitForFunction(async () => {
    const noms = await caches.keys()
    for (const n of noms) {
      const c = await caches.open(n)
      const cle = (await c.keys()).find(r => new URL(r.url).pathname.endsWith('/index.html') || new URL(r.url).pathname.endsWith('/'))
      if (cle) return true
    }
    return false
  }, null, { timeout: 20_000 })
}

test('le manifeste décrit une application installable', async ({ request }) => {
  const res = await request.get('/manifest.webmanifest')
  expect(res.ok()).toBe(true)
  const m = await res.json()
  expect(m.name).toBe('Little Heroes Academy')
  expect(m.start_url).toBe('./')
  expect(m.display).toBe('standalone')
  const tailles = m.icons.map(i => i.sizes)
  expect(tailles).toEqual(expect.arrayContaining(['192x192', '512x512']))
  expect(m.icons.some(i => i.purpose === 'maskable')).toBe(true)
  // Chaque icône existe vraiment (un manifeste avec une icône cassée n'est pas installable).
  for (const icone of m.icons) {
    const r = await request.get('/' + icone.src)
    expect(r.status(), icone.src).toBe(200)
    expect(r.headers()['content-type']).toContain('image/png')
  }
})

test('les libellés de l\'écran de jeu sont lisibles en petit (jamais coupés au bord de l\'écran)', async ({ page }) => {
  // Sur téléphone (375 px) ou tablette en portrait, le nom de l'étape en cours doit s'afficher :
  // quand il est masqué, l'enfant ne sait pas où il en est. Voir la classe `.stage-name` dans App.vue.
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: /Anglais · avec Leo/ }).click()
  await page.locator('.level-node').first().click()
  const nom = page.locator('.stage-pill.on .stage-name')
  await expect(nom).toBeVisible()
  await expect(nom).toHaveText(/Quiz/)
  // Le nom est bien dans l'écran : le bord droit du libellé ne dépasse pas la largeur du téléphone.
  const boite = await nom.boundingBox()
  expect(boite.x + boite.width).toBeLessThanOrEqual(375)
})

test('la page ne défile pas sur le côté, même quand l\'espace parent pousse le contenu', async ({ page }) => {
  // Sur tablette, les champs de l'espace parent rendaient la page plus large que l'écran : la page
  // commençait alors à défiler à droite (voir `.sky` dans game.css).
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/')
  await page.getByRole('button', { name: /Espace parent/ }).click()
  await page.locator('.overlay input').first().fill('9999')
  const mesure = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    largeur: window.innerWidth,
    ecran: window.scrollX,
  }))
  expect(mesure.page).toBeLessThanOrEqual(mesure.largeur + 1)
  expect(mesure.ecran).toBe(0)
})

test('le score reste sur une ligne, même sur un petit téléphone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() => localStorage.setItem('little-heroes-academy-v1', JSON.stringify({ unlockAll: true, points: 9999 })))
  await page.goto('/')
  await page.getByRole('button', { name: /Arabe · avec Nour/ }).click()
  await page.locator('.level-node').first().click()
  const pastille = page.locator('.stage-pill.run')
  await expect(pastille).toBeVisible()
  const boite = await pastille.boundingBox()
  expect(boite.y).toBeLessThan(140) // dans la première ligne des pastilles, pas renvoyée à la ligne
})

test('sans réseau après la première visite : le jeu entier se relance', async ({ page, context }) => {
  await page.goto('/')
  await attendreHorsLigne(page)
  await expect(page.getByRole('heading', { name: 'Choisis ton monde !' })).toBeVisible()

  // On coupe Internet. Le jeu doit se relancer, avec ses polices, ses pages et son service worker.
  // Juste après l'installation, le navigateur peut mettre un court instant à lui confier la page :
  // on laisse le service worker prendre la main, puis on réessaie une fois si besoin.
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 20_000 }).catch(() => {})
  await context.setOffline(true)
  await page.reload().catch(async () => { await page.waitForTimeout(500); await page.reload() })
  await expect(page.getByRole('heading', { name: 'Choisis ton monde !' })).toBeVisible()

  // Et on joue un vrai début de niveau hors-ligne, jusqu'à l'étape de la carte au trésor.
  await page.getByRole('button', { name: /Islam · avec Hakim/ }).click()
  await page.locator('.level-node').first().click()
  const choix = page.locator('.qcard .choice')
  await expect(choix.first()).toBeVisible()
  await context.setOffline(false)
})

test('bandeau « Installer » : marche à suivre iPhone et Android, « Plus tard » est retenu', async ({ page }) => {
  await page.goto('./')
  const bandeau = page.locator('.install.banner')
  await expect(bandeau).toBeVisible()
  await bandeau.getByRole('button', { name: /Comment faire/ }).click()
  await expect(bandeau.getByRole('heading', { name: /iPhone et iPad/ })).toBeVisible()
  await expect(bandeau.getByRole('heading', { name: /Android/ })).toBeVisible()
  await expect(bandeau.getByText(/Sur l'écran d'accueil/)).toBeVisible()
  // L'icône telle qu'elle apparaîtra sur l'écran d'accueil, pour les deux systèmes.
  for (const nom of [/sur iPhone/, /sur Android/]) {
    const img = bandeau.getByRole('img', { name: nom })
    await expect(img).toBeVisible()
    expect(await img.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true)
  }
  await bandeau.getByRole('button', { name: 'Plus tard' }).click()
  await expect(bandeau).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.install.banner')).toHaveCount(0)
  // La marche à suivre reste dans l'espace parent.
  await page.getByRole('button', { name: /Espace parent/ }).click()
  const [a, b] = (await page.locator('label[for="pcode"]').innerText()).match(/\d+/g).map(Number)
  await page.locator('#pcode').fill(String(a * b))
  await page.getByRole('button', { name: 'Entrer' }).click()
  await expect(page.locator('.install.parent').getByRole('heading', { name: /iPhone et iPad/ })).toBeVisible()
})

test('bandeau marocain avec emblème, pied de page avec les auteurs', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('img', { name: /deux lionceaux/ })).toBeVisible()
  await expect(page.locator('.site-footer')).toContainText('Auteur : NACIME & LILA')
  // Pas de lien dans le pied de page : l'enfant ne quitte pas le jeu.
  await expect(page.locator('.site-footer a')).toHaveCount(0)
})
