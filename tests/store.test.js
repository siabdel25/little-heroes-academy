// Sauvegarde : l'insertion du niveau « Les petites voyelles » ne doit faire perdre aucune étoile.
import { describe, it, expect } from 'vitest'
import { migrate } from '../src/store.js'
import { worlds } from '../src/levels.js'

describe('migrate (layout 1 → 2)', () => {
  it('décale les étoiles de « Je lis des mots » d\'une place, sans toucher le reste', () => {
    const s = migrate({ layout: 1, stars: { 'arabe-0': 3, 'arabe-4': 2, 'arabe-5': 1, 'arabe-8': 3, 'anglais-5': 2, 'islam-1': 3 } })
    expect(s.stars).toEqual({ 'arabe-0': 3, 'arabe-4': 2, 'arabe-6': 1, 'arabe-9': 3, 'anglais-5': 2, 'islam-1': 3 })
    expect(s.layout).toBe(2)
  })

  it('une sauvegarde sans `layout` (avant les voyelles) est migrée', () => {
    expect(migrate({ stars: { 'arabe-5': 2 } }).stars).toEqual({ 'arabe-6': 2 })
  })

  it('une sauvegarde déjà en layout 2 ne bouge plus (pas de double décalage)', () => {
    const s = { layout: 2, stars: { 'arabe-6': 2 } }
    expect(migrate(migrate(s)).stars).toEqual({ 'arabe-6': 2 })
  })

  it('les places décalées correspondent bien aux niveaux « Je lis des mots »', () => {
    const arabe = worlds.find(w => w.id === 'arabe').levels.map(l => l.title)
    expect(arabe[5]).toBe('Les petites voyelles')
    expect(arabe.slice(6)).toEqual(['Je lis des mots · 1', 'Je lis des mots · 2', 'Je lis des mots · 3', 'Je lis des mots · 4'])
  })
})

describe('niveau des petites voyelles', () => {
  const lvl = worlds.find(w => w.id === 'arabe').levels[5]
  it('les 3 choix d\'une syllabe sont la même consonne avec fatha, kasra et damma', () => {
    for (let n = 0; n < 300; n++) {
      const d = lvl.build()
      for (const q of d.quiz) {
        const shown = q.choices.map(c => c.big || c.text)
        if (q.choices[0].big) expect(new Set(shown.map(t => t[0])).size, JSON.stringify(shown)).toBe(1)
      }
    }
  })
  it('le soukoun est toujours la bonne réponse de la 3e porte', () => {
    for (let n = 0; n < 50; n++) {
      const g = lvl.build().gates[2]
      expect(g.choices[g.answer].text).toMatch(/^soukoun/)
    }
  })
})
