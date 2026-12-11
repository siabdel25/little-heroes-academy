// Recherche de la voix d'une langue : les appareils écrivent le code de langue de plusieurs façons.
import { describe, it, expect } from 'vitest'
import { findVoice, voiceReport } from '../src/audio.js'

describe('findVoice', () => {
  const voix = [{ lang: 'fr-FR', name: 'Amélie' }, { lang: 'ar_EG', name: 'Tarik' }, { lang: 'EN-gb', name: 'Daniel' }]

  it('trouve la voix arabe, même écrite ar_EG', () => {
    expect(findVoice(voix, 'ar').name).toBe('Tarik')
  })
  it('ignore la casse', () => {
    expect(findVoice(voix, 'en').name).toBe('Daniel')
  })
  it('renvoie null sans voix arabe, sans liste, ou avec des voix incomplètes', () => {
    expect(findVoice([{ lang: 'fr-FR' }], 'ar')).toBeNull()
    expect(findVoice(undefined, 'ar')).toBeNull()
    expect(findVoice([null, {}, { lang: '' }], 'ar')).toBeNull()
  })
})

describe('voiceReport', () => {
  it('dit « pas de synthèse vocale » hors navigateur, sans jamais échouer', async () => {
    expect(await voiceReport(10)).toEqual({ synth: false, fr: false, ar: false, en: false })
  })
})
