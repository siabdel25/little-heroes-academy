// Réglages › Partager : période de 3 jours, code d'invitation, code PIN admin.
import { describe, it, expect } from 'vitest'
import { period, inviteCode, shareUrl, pinHash, validPin } from '../src/share.js'

const jour = (a, m, j, h = 12) => new Date(a, m - 1, j, h)

describe('période de 3 jours', () => {
  it('dure exactement 3 jours, puis le code change', () => {
    const debut = period(jour(2026, 12, 14)).start
    const codes = []
    for (let i = 0; i < 9; i++) {
      const d = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i, 10)
      codes.push(inviteCode(period(d).n))
    }
    expect(new Set(codes.slice(0, 3)).size).toBe(1)
    expect(new Set(codes.slice(3, 6)).size).toBe(1)
    expect(codes[2]).not.toBe(codes[3])
    expect(codes[5]).not.toBe(codes[6])
  })

  it('le même jour donne le même code, du matin au soir', () => {
    expect(period(jour(2026, 12, 14, 0)).n).toBe(period(jour(2026, 12, 14, 23)).n)
  })

  it('début et fin encadrent la date, 2 jours d\'écart', () => {
    const now = jour(2026, 12, 31)
    const p = period(now)
    expect(p.start.getTime()).toBeLessThanOrEqual(now.getTime())
    expect(p.end.getTime() + 86400000).toBeGreaterThan(now.getTime())
    expect(Math.round((p.end - p.start) / 86400000)).toBe(2)
  })

  it('code de 4 caractères lisibles, différent d\'une période à l\'autre (sur un an)', () => {
    const codes = []
    for (let n = 6000; n < 6122; n++) codes.push(inviteCode(n))
    for (const c of codes) expect(c).toMatch(/^[A-HJ-NP-Z2-9]{4}$/)
    for (let i = 1; i < codes.length; i++) expect(codes[i]).not.toBe(codes[i - 1])
  })

  it('l\'adresse partagée garde le chemin du jeu et remplace un ancien code', () => {
    const loc = { origin: 'https://heroes.dimatlas.com', pathname: '/', search: '?invite=OLD' }
    expect(shareUrl(loc, 6000)).toBe(`https://heroes.dimatlas.com/?invite=${inviteCode(6000)}`)
  })
})

describe('code PIN admin', () => {
  it('4 à 6 chiffres seulement', () => {
    for (const ok of ['1234', '123456']) expect(validPin(ok)).toBe(true)
    for (const non of ['', '123', '1234567', '12a4', ' 1234']) expect(validPin(non)).toBe(false)
  })
  it('gardé en empreinte, jamais en clair', () => {
    expect(pinHash('2580')).not.toContain('2580')
    expect(pinHash('2580')).toBe(pinHash('2580'))
    expect(pinHash('2580')).not.toBe(pinHash('2581'))
  })
})
