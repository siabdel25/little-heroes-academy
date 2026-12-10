// Fabrique les icônes PNG de la PWA à partir de public/icon.svg (aucune police, aucun fichier extérieur).
// À relancer seulement si l'icône change : node scripts/make-icons.mjs
// Nécessite Playwright (déjà installé pour les tests) : Chrome ou Chromium sur la machine.
import { chromium } from '@playwright/test'
import fs from 'node:fs'

const svg = fs.readFileSync(new URL('../public/icon.svg', import.meta.url), 'utf8')
// `maskable` : Android rogne les bords dans un cercle ou un carré arrondi. On garde le dessin
// dans les 80 % centraux (zone dite « safe ») et on remplit le reste avec le ciel de l'icône.
const maskable = svg
  .replace('viewBox="0 0 512 512"', 'viewBox="-64 -64 640 640"')
  .replace('<rect width="512" height="512" fill="url(#ciel)"/>', '<rect x="-64" y="-64" width="640" height="640" fill="#59C9FF"/>')

const sizes = [
  { file: 'icon-192.png', size: 192, source: svg },
  { file: 'icon-512.png', size: 512, source: svg },
  { file: 'icon-maskable-512.png', size: 512, source: maskable },
  { file: 'apple-touch-icon.png', size: 180, source: svg },
]

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined })
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 })
for (const { file, size, source } of sizes) {
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${source}`)
  const out = new URL(`../public/${file}`, import.meta.url)
  await page.screenshot({ path: out.pathname, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
  console.log(`${file} (${size}x${size})`)
}
await browser.close()
