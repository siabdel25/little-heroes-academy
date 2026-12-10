// Génère 300 fois chaque niveau de chaque monde et vérifie que les épreuves sont jouables :
// 5 questions de quiz, 5 paires, 3 portes, 4 ou 5 questions d'ami (ou 4 mots à reconstruire),
// 3 choix par question, aucun doublon, bonne réponse valide, aucune question répétée dans un niveau.
import { describe, it, expect } from 'vitest'
import content from '../src/content.json'
import { worlds } from '../src/levels.js'

const RUNS = 300

const shown = c => Boolean(c && (c.text || c.big))
const choiceKey = c => [c.text ?? '', c.big ?? '', c.sub ?? ''].join('|')
const isText = s => typeof s === 'string' && s.trim().length > 0
const isLines = a => Array.isArray(a) && a.length > 0 && a.every(l => isText(l.text) && ['fr', 'ar', 'en'].includes(l.lang))

// Renvoie la liste des problèmes d'une question (liste vide = question jouable).
function questionProblems(q, where) {
  const out = []
  if (!isText(q.prompt)) out.push(`${where} : consigne vide`)
  if (!Array.isArray(q.choices) || q.choices.length !== 3) {
    out.push(`${where} : ${q.choices && q.choices.length} choix au lieu de 3 (« ${q.prompt} »)`)
    return out
  }
  if (!q.choices.every(shown)) out.push(`${where} : un choix n'affiche rien (« ${q.prompt} »)`)
  const keys = q.choices.map(choiceKey)
  if (new Set(keys).size !== keys.length) out.push(`${where} : doublon dans les choix ${JSON.stringify(keys)} (« ${q.prompt} »)`)
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) out.push(`${where} : answer invalide (${q.answer}) (« ${q.prompt} »)`)
  if (!isLines(q.say)) out.push(`${where} : consigne à lire à voix haute absente ou mal formée (« ${q.prompt} »)`)
  return out
}

function pairsProblems(pairs, where) {
  const out = []
  if (!Array.isArray(pairs) || pairs.length !== 5) return [`${where} : ${pairs && pairs.length} paires au lieu de 5`]
  pairs.forEach((p, i) => {
    if (!isText(p.left) || !isText(p.right)) out.push(`${where} : paire ${i + 1} incomplète ${JSON.stringify([p.left, p.right])}`)
    if (!isLines(p.say)) out.push(`${where} : paire ${i + 1} sans voix`)
  })
  for (const side of ['left', 'right']) {
    const v = pairs.map(p => p[side])
    if (new Set(v).size !== v.length) out.push(`${where} : doublon à ${side === 'left' ? 'gauche' : 'droite'} ${JSON.stringify(v)} (association impossible à lever)`)
  }
  return out
}

function builderProblems(words, where) {
  const out = []
  if (!Array.isArray(words) || words.length !== 4) return [`${where} : ${words && words.length} mots à reconstruire au lieu de 4`]
  const seen = new Set()
  for (const w of words) {
    if (!isText(w.ar) || !isText(w.vow) || !isText(w.fr) || !isText(w.tr) || !isText(w.emoji)) out.push(`${where} : mot incomplet ${JSON.stringify(w.ar)}`)
    if (!Array.isArray(w.letters) || w.letters.length < 2 || w.letters.join('') !== w.ar) out.push(`${where} : lettres de « ${w.ar} » incohérentes`)
    if (seen.has(w.ar)) out.push(`${where} : mot en double « ${w.ar} »`)
    seen.add(w.ar)
  }
  return out
}

function learnProblems(cards, where) {
  const out = []
  if (!Array.isArray(cards) || cards.length === 0) return [`${where} : étape « J'apprends » vide`]
  cards.forEach((c, i) => {
    if (!isLines(c.say)) out.push(`${where} : carte ${i + 1} sans voix`)
    if (!isText(c.fr) && !isText(c.title) && !isText(c.word)) out.push(`${where} : carte ${i + 1} sans texte`)
  })
  return out
}

function levelProblems(d, where) {
  const out = []
  if (!Array.isArray(d.quiz) || d.quiz.length !== 5) out.push(`${where} : ${d.quiz && d.quiz.length} questions de quiz au lieu de 5`)
  else d.quiz.forEach((q, i) => out.push(...questionProblems(q, `${where} quiz ${i + 1}`)))

  out.push(...pairsProblems(d.pairs, `${where} association`))

  if (!Array.isArray(d.gates) || d.gates.length !== 3) out.push(`${where} : ${d.gates && d.gates.length} portes au lieu de 3`)
  else d.gates.forEach((q, i) => out.push(...questionProblems(q, `${where} porte ${i + 1}`)))

  // L'ami pose 4 ou 5 questions. Dans les niveaux de lecture, il n'y a pas de questions :
  // l'enfant y reconstruit 4 mots (`builder`).
  if (d.builder) out.push(...builderProblems(d.builder, `${where} ami (mots)`))
  if (d.boss) {
    if (d.builder) out.push(`${where} : à la fois « boss » et « builder »`)
    else if (!Array.isArray(d.boss) || ![4, 5].includes(d.boss.length)) out.push(`${where} : ${d.boss.length} questions d'ami au lieu de 4 ou 5`)
    else d.boss.forEach((q, i) => out.push(...questionProblems(q, `${where} ami ${i + 1}`)))
  } else if (!d.builder) {
    out.push(`${where} : pas d'épreuve d'ami (ni questions, ni mots)`)
  }

  if ('learn' in d && d.learn) out.push(...learnProblems(d.learn, `${where} J'apprends`))

  // Aucune question ne revient dans une même épreuve : même consigne, même support (même verset).
  // « Ce qui est posé » : le support de la question (verset, lettres, image). Pour une question sans
  // support affiché (lettre cachée, « écoute ! »), c'est ce qui se dit — le vrai contenu de la question.
  const pose = q => q.box || (q.big && q.big !== '👂' && q.big !== '🔎' ? { image: q.big } : { dit: (q.say || []).map(l => l.text) })
  const cle = q => `${q.prompt} | ${JSON.stringify(pose(q))}`
  for (const [nom, liste] of [['quiz', d.quiz], ['portes', d.gates], ['ami', d.builder ? [] : d.boss]]) {
    const vues = new Set()
    const doubles = (liste || []).map(cle).filter(k => (vues.has(k) ? true : (vues.add(k), false)))
    if (doubles.length) out.push(`${where} : question en double dans ${nom} ${JSON.stringify(doubles)}`)
  }
  return out
}

// D'une épreuve à l'autre (quiz → portes → ami) : la même question ne revient pas.
// `epreuves` : les épreuves à comparer, dans l'ordre du niveau.
const cleEntre = q => `${q.prompt} | ${JSON.stringify(q.box || q.big || q.say)}`
function repeatsAcross(epreuves, where) {
  const out = []
  const vues = new Map()
  for (const [nom, liste] of epreuves) {
    for (const q of liste) {
      const k = cleEntre(q)
      if (vues.has(k)) out.push(`${where} : « ${q.prompt} » posée dans ${vues.get(k)} puis dans ${nom}`)
      else vues.set(k, nom)
    }
  }
  return out
}

// Dans les niveaux d'islam, la bonne réponse est toujours la première de `choices` dans content.json.
const islamSources = [content.islamQuestions, content.pillarsQuestions]
function islamAnswerProblems(d, where, source) {
  const out = []
  for (const q of [...d.quiz, ...d.gates, ...d.boss]) {
    const src = source.find(s => s.q === q.prompt)
    if (!src) { out.push(`${where} : question « ${q.prompt} » introuvable dans content.json`); continue }
    const got = q.choices[q.answer].text
    if (got !== src.choices[0]) out.push(`${where} : « ${q.prompt} » → bonne réponse « ${got} » au lieu de « ${src.choices[0]} »`)
    const same = [...q.choices.map(c => c.text)].sort().join('|') === [...src.choices].sort().join('|')
    if (!same) out.push(`${where} : « ${q.prompt} » : les choix affichés ne sont pas ceux de content.json`)
  }
  // Aucune répétition à l'intérieur d'une épreuve.
  for (const [name, list] of [['quiz', d.quiz], ['portes', d.gates], ['ami', d.boss]]) {
    const prompts = list.map(q => q.prompt)
    if (new Set(prompts).size !== prompts.length) out.push(`${where} : la même question deux fois dans ${name}`)
  }
  // D'une épreuve à l'autre, dès que le thème a assez de questions : 8 pour quiz + portes,
  // 12 pour quiz + portes + ami. En dessous, l'épreuve en manque révise le thème.
  if (source.length >= 12) out.push(...repeatsAcross([['quiz', d.quiz], ['portes', d.gates], ['ami', d.boss]], where))
  else if (source.length >= 8) out.push(...repeatsAcross([['quiz', d.quiz], ['portes', d.gates]], where))
  return out
}

describe('mondes et niveaux', () => {
  it('3 mondes, chacun avec des niveaux complets', () => {
    expect(worlds.map(w => w.id)).toEqual(['arabe', 'anglais', 'islam'])
    for (const w of worlds) {
      expect(w.levels.length, w.title).toBeGreaterThanOrEqual(5)
      for (const l of w.levels) {
        expect(isText(l.title), `titre de niveau (${w.id})`).toBe(true)
        expect(isText(l.sticker), `autocollant de « ${l.title} »`).toBe(true)
        expect(typeof l.build, `build de « ${l.title} »`).toBe('function')
        expect(isText(l.boss.emoji) && isText(l.boss.name) && isText(l.boss.text), `ami de « ${l.title} »`).toBe(true)
      }
    }
  })

  it('chaque niveau a son propre autocollant', () => {
    const stickers = worlds.flatMap(w => w.levels.map(l => l.sticker))
    const dup = stickers.filter((s, i) => stickers.indexOf(s) !== i)
    expect(dup).toEqual([])
  })

  it('chaque niveau a un ami différent', () => {
    const names = worlds.flatMap(w => w.levels.map(l => l.boss.name))
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })
})

for (const w of worlds) {
  describe(`monde ${w.id} : ${w.title}`, () => {
    w.levels.forEach((lvl, i) => {
      it(`niveau ${i + 1} « ${lvl.title} » : ${RUNS} générations jouables`, () => {
        const problems = new Set()
        const source = w.id === 'islam' ? islamSources[i] : null   // niveaux 1 et 2 : questions simples
        for (let n = 0; n < RUNS; n++) {
          const d = lvl.build()
          levelProblems(d, `${w.id} niveau ${i + 1}`).forEach(p => problems.add(p))
          if (source) islamAnswerProblems(d, `${w.id} niveau ${i + 1}`, source).forEach(p => problems.add(p))
          // Sourates : chaque question a son propre verset, d'une épreuve à l'autre aussi.
          if (w.id === 'islam' && !source) repeatsAcross([['quiz', d.quiz], ['portes', d.gates], ['ami', d.boss]], `${w.id} niveau ${i + 1}`).forEach(p => problems.add(p))
        }
        expect([...problems].slice(0, 10)).toEqual([])
      })
    })
  })
}
