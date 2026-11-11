// Vérifie toutes les cartes au trésor : forme, symboles, et surtout que tout est atteignable depuis S.
// `#` mur, `.` chemin, `S` départ, `G` trésor, `A` `B` `C` portes, `D` boussole, `*` étoile.
import { describe, it, expect } from 'vitest'
import content from '../src/content.json'
import { worlds } from '../src/levels.js'

const ROWS = 7
const COLS = 9

// Cartes brutes du JSON + cartes réellement utilisées par les niveaux (certaines sont retournées).
const maps = [
  ...content.maps.map((map, i) => ({ name: `carte ${i} (content.json)`, map })),
  ...worlds.flatMap(w => w.levels.map((l, i) => ({ name: `${w.id} niveau ${i + 1} « ${l.title} »`, map: l.map }))),
]

const find = (map, ch) => {
  const out = []
  map.forEach((row, y) => [...row].forEach((c, x) => { if (c === ch) out.push([x, y]) }))
  return out
}

// Parcours en largeur depuis S. `blocked` : symboles qu'on ne peut pas traverser.
function reach(map, blocked) {
  const [start] = find(map, 'S')
  const seen = new Set([start.join(',')])
  const queue = [start]
  while (queue.length) {
    const [x, y] = queue.shift()
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy
      const c = map[ny] && map[ny][nx]
      if (!c || blocked.includes(c) || seen.has(`${nx},${ny}`)) continue
      seen.add(`${nx},${ny}`)
      queue.push([nx, ny])
    }
  }
  return seen
}

describe('cartes au trésor', () => {
  it('il y a au moins une carte et chaque niveau en a une', () => {
    expect(content.maps.length).toBeGreaterThanOrEqual(5)
    for (const w of worlds) for (const l of w.levels) expect(Array.isArray(l.map), l.title).toBe(true)
  })

  for (const { name, map } of maps) {
    describe(name, () => {
      it(`fait ${ROWS} lignes de ${COLS} caractères, entourée de murs`, () => {
        expect(map).toHaveLength(ROWS)
        map.forEach((row, y) => expect(row, `ligne ${y + 1}`).toHaveLength(COLS))
        expect(map[0]).toBe('#'.repeat(COLS))
        expect(map[ROWS - 1]).toBe('#'.repeat(COLS))
        map.forEach((row, y) => expect([row[0], row[COLS - 1]], `bords de la ligne ${y + 1}`).toEqual(['#', '#']))
      })

      it('n\'utilise que les symboles connus', () => {
        const bad = map.join('').replace(/[#.SGABCD*]/g, '')
        expect(bad).toBe('')
      })

      it('a un départ, un trésor et les trois portes A, B, C, chacun une seule fois', () => {
        for (const ch of 'SGABC') expect(find(map, ch), `symbole ${ch}`).toHaveLength(1)
        expect(find(map, 'D').length, 'boussoles').toBeGreaterThanOrEqual(1)
      })

      it('est entièrement atteignable depuis S', () => {
        const seen = reach(map, ['#'])
        const lost = []
        map.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '#' && !seen.has(`${x},${y}`)) lost.push(`${c} en colonne ${x + 1}, ligne ${y + 1}`) }))
        expect(lost).toEqual([])
      })

      it('permet d\'ouvrir les 3 portes sans traverser le trésor (fermé tant qu\'il manque une clé)', () => {
        const seen = reach(map, ['#', 'G'])
        const unreachable = 'ABC'.split('').filter(ch => !seen.has(find(map, ch)[0].join(',')))
        expect(unreachable, 'portes inaccessibles avant le trésor').toEqual([])
      })
    })
  }
})
