// Surveille chaque test : le jeu ne doit jamais lever d'erreur JavaScript ni appeler un site extérieur
// (règle absolue de vie privée : aucun appel réseau hors de l'appareil).
import { test as base, expect } from '@playwright/test'

export { expect }

const LOCAL = new Set(['127.0.0.1', 'localhost'])

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    // Le site testé compte comme « chez soi » (conteneur, site en ligne) ; tout autre site reste interdit.
    const chezSoi = new Set([...LOCAL, new URL(baseURL).hostname])
    const erreurs = []
    const externes = []

    page.on('pageerror', e => erreurs.push(`exception : ${e.message}`))
    page.on('console', m => {
      // Les mp3 de récitation absents donnent un 404 attendu tant que public/audio/ est vide.
      if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erreurs.push(`console.error : ${m.text()}`)
    })
    page.on('request', r => {
      const u = new URL(r.url())
      if (/^https?:$/.test(u.protocol) && !chezSoi.has(u.hostname)) externes.push(r.url())
    })

    await use(page)

    expect(erreurs, 'erreurs JavaScript pendant le parcours').toEqual([])
    expect(externes, 'appels vers un site extérieur (interdit)').toEqual([])
  },
})
