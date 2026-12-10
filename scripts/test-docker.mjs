// Teste l'application telle qu'elle sera donnée (image Docker), puis efface tout.
//
//   PW_CHANNEL=chrome node scripts/test-docker.mjs [E2E_ALL=1]
//
// 1. construit l'image (docker build) ;
// 2. démarre le conteneur et attend qu'il soit « healthy » ;
// 3. joue les parcours réels (e2e/parcours.spec.js) dans le jeu servi par le conteneur,
//    sur trois tailles d'écran : ordinateur, tablette en portrait, téléphone ;
// 4. vérifie le service worker du conteneur, l'installation (manifeste, icônes) et le hors-ligne ;
// 5. surveille les écrans étroits : rien ne doit déborder à droite, et les boutons font au moins 48 px ;
// 6. arrête et supprime le conteneur (l'image est gardée).
//
// Le serveur de test local (playwright.config.js) n'est pas utilisé : PLAYWRIGHT_TEST_BASE_URL
// pointe directement sur le conteneur.
import { spawn, spawnSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const IMAGE = 'little-heroes-academy:test'
const CONTENEUR = 'little-heroes-test'
const PORT = 18099
const URL = `http://127.0.0.1:${PORT}/`
const racine = path.resolve(import.meta.dirname, '..')

const docker = (...args) => {
  const r = spawnSync('docker', args, { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`docker ${args.join(' ')} :\n${r.stderr || r.stdout}`)
  return r.stdout.trim()
}

// Sans Docker Desktop (BuildKit indisponible ici), le constructeur classique fait le même travail.
function construire() {
  const etape = args => {
    const r = spawnSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'inherit', 'inherit'] })
    if (r.status === 0) return
    throw new Error(`docker ${args.join(' ')} a échoué`)
  }
  try { etape(['build', '-t', IMAGE, '.']) } catch {
    console.log('→ construction avec le constructeur classique (DOCKER_BUILDKIT=0)')
    const r = spawnSync('docker', ['build', '-t', IMAGE, '.'], { encoding: 'utf8', stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, DOCKER_BUILDKIT: '0' } })
    if (r.status !== 0) throw new Error('docker build a échoué')
  }
}

async function attendreSante() {
  for (let i = 0; i < 60; i++) {
    const etat = docker('inspect', '--format', '{{.State.Health.Status}}', CONTENEUR)
    if (etat === 'healthy') return
    if (etat === 'unhealthy') throw new Error('conteneur « unhealthy » (voir docker logs little-heroes-test)')
    await new Promise(r => setTimeout(r, 500))
  }
  throw new Error('le conteneur ne devient pas « healthy »')
}

// ---------- Parcours réels dans le conteneur ----------
function parcours() {
  return new Promise((resoudre, rejeter) => {
    // `npx playwright test` lance le serveur de test déclaré dans playwright.config.js.
    // Le conteneur joue ce rôle : on le lance depuis un dossier sans configuration.
    const dossier = fs.mkdtempSync(path.join(racine, 'test-results', 'sans-config-'))
    const args = ['playwright', 'test', path.join(racine, 'e2e', 'parcours.spec.js'), '--config', path.join(racine, 'playwright.config.js')]
    const p = spawn('npx', args, {
      cwd: racine,
      stdio: 'inherit',
      env: { ...process.env, PLAYWRIGHT_TEST_BASE_URL: URL, CI: '' },
    })
    p.on('exit', code => (code === 0 ? resoudre() : rejeter(new Error(`parcours : ${code} test(s) en échec`))))
  })
}

// ---------- Écrans étroits : rien ne déborde, les boutons restent gros ----------
async function verifierEcransEtroits(navigateur) {
  const tailles = [
    { nom: 'téléphone', width: 360, height: 740 },
    { nom: 'téléphone petit', width: 320, height: 640 },
    { nom: 'tablette portrait', width: 768, height: 1024 },
    { nom: 'tablette paysage', width: 1024, height: 768 },
  ]
  const problemes = []
  for (const taille of tailles) {
    const page = await navigateur.newPage({ viewport: { width: taille.width, height: taille.height } })
    await page.addInitScript(() => localStorage.setItem('little-heroes-academy-v1', JSON.stringify({ unlockAll: true })))
    await page.goto(URL)
    const mesurer = async (ou) => {
      await page.waitForTimeout(150)
      const r = await page.evaluate(() => {
        const trop = [...document.querySelectorAll('body *')]
          .filter(el => {
            const b = el.getBoundingClientRect()
            if (b.width === 0) return false
            // Les nuages et les collines du décor sont volontairement plus larges que l'écran.
            if (el.closest('.cloud, .hills')) return false
            return b.right > window.innerWidth + 1 || b.left < -1
          })
          .slice(0, 3)
          .map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} : « ${(el.textContent || '').trim().slice(0, 30)} »`)
        const petits = [...document.querySelectorAll('button')]
          .filter(b => b.offsetParent !== null)
          .map(b => ({ h: b.getBoundingClientRect().height, t: (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 24) }))
          .filter(b => b.h < 48 && b.h > 0)
          .map(b => `${b.t} (${Math.round(b.h)} px)`)
        return { trop, petits }
      })
      if (r.trop.length) problemes.push(`${taille.nom} · ${ou} : déborde à droite → ${r.trop.join(' ; ')}`)
      if (r.petits.length) problemes.push(`${taille.nom} · ${ou} : boutons < 48 px → ${r.petits.join(' ; ')}`)
    }
    await mesurer('accueil')
    await page.getByRole('button', { name: /Arabe · avec Nour/ }).click()
    await mesurer('niveaux')
    await page.locator('.level-node').nth(5).click()  // « Je lis des mots · 1 » : J'apprends puis quiz
    await mesurer('J\'apprends')
    for (let i = 0; i < 7; i++) {
      const nxt = page.locator('.learn button', { hasText: 'Suivant' })
      if (!(await nxt.count())) break
      await nxt.click()
    }
    await page.locator('.learn button', { hasText: 'On joue' }).click()
    await page.locator('.btn-toon.green.big', { hasText: 'Continuer' }).click()
    await mesurer('quiz')
    await page.close()
  }
  return problemes
}

// ---------- Service worker de l'image : hors-ligne, icônes ----------
async function verifierPWA(navigateur) {
  const page = await navigateur.newPage({ viewport: { width: 800, height: 900 } })
  await page.goto(URL)
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker.getRegistration()
    if (!reg || !reg.active) return false
    const noms = await caches.keys()
    for (const n of noms) {
      const cles = await (await caches.open(n)).keys()
      if (cles.some(c => c.url.endsWith('/index.html'))) return true
    }
    return false
  }, null, { timeout: 20_000 })
  const manifeste = await (await fetch(URL + 'manifest.webmanifest')).json()
  if (manifeste.display !== 'standalone' || manifeste.icons.length < 3) throw new Error('manifeste incomplet')
  // Même précaution que dans e2e/pwa.spec.js : attendre que le service worker ait la main sur la page
  // (l'installation dans le cache et la prise de contrôle ne sont pas simultanées).
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 20_000 }).catch(() => {})
  await page.context().setOffline(true)
  await page.reload().catch(async () => { await page.waitForTimeout(500); await page.reload() })
  const titre = await page.locator('h1.title').innerText()
  await page.context().setOffline(false)
  await page.close()
  if (!/Choisis ton monde/.test(titre)) throw new Error('le jeu ne se relance pas sans réseau')
  return manifeste
}

// ---------- Programme ----------
let code = 0
try {
  console.log('→ 1/5 construction de l’image Docker…')
  construire()
  console.log('→ 2/5 démarrage du conteneur…')
  spawnSync('docker', ['rm', '-f', CONTENEUR], { encoding: 'utf8' })
  docker('run', '-d', '--name', CONTENEUR, '-p', `127.0.0.1:${PORT}:8080`, IMAGE)
  await attendreSante()
  console.log('   conteneur healthy :', docker('inspect', '--format', '{{.State.Health.Status}}', CONTENEUR))

  console.log('→ 3/5 parcours réels dans le conteneur (Chrome)…')
  await parcours()

  const navigateur = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined })
  console.log('→ 4/5 PWA : service worker, manifeste, jeu sans réseau…')
  const manifeste = await verifierPWA(navigateur)
  console.log(`   manifeste : ${manifeste.name} (${manifeste.icons.length} icônes), relance hors-ligne OK`)

  console.log('→ 5/5 écrans étroits (téléphone, tablette)…')
  const problemes = await verifierEcransEtroits(navigateur)
  await navigateur.close()
  if (problemes.length) {
    console.log(`\n✗ ${problemes.length} problème(s) d'affichage :`)
    for (const p of problemes) console.log('  -', p)
    code = 1
  } else {
    console.log('   ✓ rien ne déborde, tous les boutons ≥ 48 px')
  }
} catch (e) {
  console.error('\n✗', e.message)
  code = 1
} finally {
  spawnSync('docker', ['rm', '-f', CONTENEUR], { encoding: 'utf8' })
}
console.log(code === 0 ? '\n✓ Test Docker réussi.' : '\n✗ Test Docker en échec.')
process.exit(code)
