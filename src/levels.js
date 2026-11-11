// Transforme le contenu pédagogique (content.json) en mondes, niveaux et épreuves.
// Pour ajouter des mots ou des questions : modifier content.json, pas ce fichier.
import content from './content.json'

export const shuffle = arr => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const sample = (arr, n) => shuffle(arr).slice(0, n)
const fr = text => ({ text, lang: 'fr' })

// Construit une question à 3 choix : la bonne réponse + 2 intrus, mélangés.
function question(base, good, pool, toChoice) {
  const others = sample(pool.filter(x => x !== good), 2)
  const items = shuffle([good, ...others])
  return { ...base, choices: items.map(toChoice), answer: items.indexOf(good) }
}

// ---------- Monde 1 : lettres arabes ----------
const L = content.letters
const letterQuiz = (l, pool) => Math.random() < 0.5
  ? question({ prompt: 'Quelle est cette lettre ?', big: l.ar, bigAr: true, say: [fr('Quelle est cette lettre ?')], after: [{ text: l.say, lang: 'ar' }] },
      l, pool, x => ({ text: x.name }))
  : question({ prompt: 'Écoute bien ! Quelle lettre entends-tu ?', big: '👂', say: [fr('Écoute bien ! Quelle lettre entends-tu ?'), { text: l.say, lang: 'ar' }], info: `C'est la lettre ${l.name}.` },
      l, pool, x => ({ big: x.ar, ar: true }))

const letterGate = (l, pool) => question(
  { prompt: `Quel mot commence par la lettre ${l.name} ?`, big: l.ar, bigAr: true, say: [fr('Quel mot commence par la lettre'), { text: l.say, lang: 'ar' }], info: `${l.word.ar} (${l.word.tr}) veut dire « ${l.word.fr} ».` },
  l, pool, x => ({ big: x.word.emoji, text: x.word.ar, ar: true, sub: `${x.word.tr} · ${x.word.fr}`, say: [{ text: x.word.ar, lang: 'ar' }] }))

const letterBoss = (l, pool) => question(
  { prompt: `Par quelle lettre commence « ${l.word.tr} » (${l.word.fr}) ?`, big: l.word.emoji, say: [fr(`Par quelle lettre commence le mot ${l.word.fr} ?`), { text: l.word.ar, lang: 'ar' }], info: `${l.word.ar} commence par ${l.name}.`, after: [{ text: l.say, lang: 'ar' }] },
  l, pool, x => ({ big: x.ar, ar: true }))

function arabicLevel(from, to) {
  const set = L.slice(from, to)
  return {
    quiz: sample(set, 5).map(l => letterQuiz(l, set)),
    pairs: sample(set, 5).map(l => ({ left: l.ar, leftAr: true, right: l.name, say: [{ text: l.say, lang: 'ar' }] })),
    gates: sample(set, 3).map(l => letterGate(l, set)),
    boss: sample(set, 4).map(l => letterBoss(l, set)),
  }
}

// Lecture de mots entiers : on décompose, on reconnaît, puis on reconstruit le mot.
function readingLevel(from, to) {
  const words = L.slice(from, to).map(l => ({ ...l.word, letters: [...l.word.ar], first: l }))
  const ar = w => ({ text: w.vow, lang: 'ar' })
  const spaced = w => w.letters.join(' ')
  const read = w => question({ prompt: 'Lis ce mot. Que veut-il dire ?', box: { word: w.vow }, say: [fr('Lis ce mot. Que veut-il dire ?')], after: [ar(w)], info: `${w.vow} se lit « ${w.tr} » : ${w.fr}.` },
    w, words, x => ({ big: x.emoji, sub: x.fr }))
  const hear = w => question({ prompt: 'Écoute ! Quel mot entends-tu ?', big: '👂', say: [fr('Écoute ! Quel mot entends-tu ?'), ar(w)], info: `« ${w.tr} » veut dire ${w.fr}.` },
    w, words, x => ({ text: x.vow, ar: true, word: true }))
  const join = w => question({ prompt: 'Colle les lettres. Quel mot obtiens-tu ?', box: { letters: w.letters }, say: [fr('Colle les lettres. Quel mot obtiens-tu ?')], after: [ar(w)], info: `${spaced(w)} → ${w.ar} (${w.tr}) : ${w.fr}.` },
    w, words, x => ({ text: x.ar, ar: true, word: true }))
  const q = shuffle(words)
  const g = shuffle(words)
  return {
    learn: words.map(w => ({ big: w.emoji, word: w.vow, letters: w.letters, tr: w.tr, fr: `${w.fr.charAt(0).toUpperCase()}${w.fr.slice(1)}. Ce mot commence par la lettre ${w.first.name}.`, say: [ar(w), fr(w.fr)] })),
    quiz: [read(q[0]), hear(q[1]), join(q[2]), read(q[3]), hear(q[4])],
    pairs: sample(words, 5).map(w => ({ left: w.vow, leftAr: true, right: `${w.emoji} ${w.fr}`, say: [ar(w)] })),
    gates: [join(g[0]), read(g[1]), join(g[2])],
    builder: sample(words, 4),
  }
}

// ---------- Monde 2 : anglais ----------
// Niveaux de vocabulaire : `list` = mots { en, fr, emoji }, `gate` = consigne en anglais pour la carte.
function englishLevel(list, gate) {
  const en = w => [{ text: w.en, lang: 'en' }]
  const name = w => question({ prompt: 'Comment dit-on en anglais ?', big: w.emoji, sub: w.fr, say: [fr(`Comment dit-on ${w.fr} en anglais ?`)], after: en(w) },
    w, list, x => ({ text: x.en }))
  const listen = w => question({ prompt: 'Écoute Leo ! Que dit-il ?', big: '👂', say: [fr('Écoute Leo ! Que dit-il ?'), ...en(w)], info: `« ${w.en} » veut dire ${w.fr}.` },
    w, list, x => ({ big: x.emoji }))
  const where = w => question({ prompt: gate(w), big: '🔎', say: [{ text: gate(w), lang: 'en' }], info: `« ${w.en} » veut dire ${w.fr}.` },
    w, list, x => ({ big: x.emoji }))
  return {
    quiz: sample(list, 5).map((w, i) => (i % 2 ? listen(w) : name(w))),
    pairs: sample(list, 5).map(w => ({ left: w.emoji, right: w.en, say: en(w) })),
    gates: sample(list, 3).map(where),
    boss: sample(list, 4).map(name),
  }
}

// Niveau « petites phrases » : on apprend d'abord, on joue ensuite.
function phraseLevel() {
  const P = content.englishPhrases
  const en = p => [{ text: p.en, lang: 'en' }]
  const meaning = p => question({ prompt: 'Que veut dire cette phrase ?', box: { text: p.en }, say: [fr('Que veut dire cette phrase ?'), ...en(p)] },
    p, P, x => ({ text: x.fr }))
  const say = p => question({ prompt: `Comment dit-on « ${p.fr.replace(/ ?[!?.]$/, '')} » en anglais ?`, big: p.emoji, say: [fr(`Comment dit-on ${p.fr} en anglais ?`)], after: en(p) },
    p, P, x => ({ text: x.en }))
  const listen = p => question({ prompt: 'Écoute Leo ! Que dit-il ?', big: '👂', say: [fr('Écoute Leo ! Que dit-il ?'), ...en(p)], info: `Leo a dit : « ${p.en} »` },
    p, P, x => ({ text: x.fr }))
  return {
    learn: P.map(p => ({ big: p.emoji, title: p.en, fr: p.fr, say: en(p) })),
    quiz: sample(P, 5).map((p, i) => (i % 2 ? say(p) : meaning(p))),
    pairs: sample(P, 5).map(p => ({ left: p.en, right: `${p.emoji} ${p.fr}`, say: en(p) })),
    gates: sample(P, 3).map(listen),
    boss: sample(P, 4).map(say),
  }
}

// ---------- Monde 3 : islam ----------
// Questions simples : la bonne réponse est toujours la première dans content.json.
function qaLevel(questions, pairs, cards) {
  const toQ = q => {
    const good = q.choices[0]
    const items = shuffle(q.choices)
    return {
      prompt: q.q, big: '🌿', say: [fr(q.q)], info: q.info,
      after: q.ar ? [{ text: q.ar, lang: 'ar' }] : null,
      choices: items.map(c => ({ text: c })), answer: items.indexOf(good),
    }
  }
  const qs = shuffle(questions)
  return {
    learn: cards && cards.map(c => ({ ...c, say: [{ text: c.ar, lang: 'ar' }, fr(c.fr)] })),
    quiz: qs.slice(0, 5).map(toQ),
    pairs: sample(pairs, 5).map(p => ({ left: p.left, sub: p.leftAr, right: p.right, say: [{ text: p.leftAr, lang: 'ar' }] })),
    gates: qs.slice(5, 8).map(toQ),
    boss: sample(questions, 4).map(toQ),
  }
}

// Sourates. Audio d'un verset : fichier audio/SSSVVV.mp3 s'il existe (récitation),
// sinon voix de synthèse (désactivable dans l'espace parent).
const pad = n => String(n).padStart(3, '0')
// Texte simplifié pour la voix de synthèse (l'affichage garde le texte othmani).
const forVoice = ar => ar.replace(/ٱ/g, 'ا').replace(/ٰ/g, 'ا').replace(/ۡ/g, 'ْ').replace(/[ـۖ-ۭ]/g, '')

function surahLevel(ids) {
  const surahs = ids.map(id => content.surahs.find(s => s.id === id))
  const verses = surahs.flatMap(s => s.verses.map(v => ({ ...v, s })))
  verses.forEach(v => { v.nextVerse = verses.find(x => x.s === v.s && x.n === v.n + 1) })
  const audio = v => ({ text: forVoice(v.ar), lang: 'ar', quran: true, file: `audio/${pad(v.s.id)}${pad(v.n)}.mp3` })
  const box = v => ({ ar: v.ar, tr: v.tr })

  const meaning = v => question({ prompt: 'Que veut dire ce verset ?', box: box(v), wide: true, say: [fr('Que veut dire ce verset ?'), audio(v)] },
    v, verses, x => ({ text: x.fr, small: true }))
  const next = v => question({ prompt: 'Quel verset vient juste après ?', box: box(v), wide: true, say: [fr('Quel verset vient juste après ?'), audio(v)], after: [audio(v.nextVerse)], info: v.nextVerse.fr },
    v.nextVerse, verses.filter(x => x !== v), x => ({ text: x.ar, verse: true, sub: x.tr }))
  const which = v => question({ prompt: 'Dans quelle sourate se trouve ce verset ?', box: box(v), say: [fr('Dans quelle sourate se trouve ce verset ?'), audio(v)], info: `Sourate ${v.s.name}, verset ${v.n}.` },
    v.s, content.surahs, x => ({ text: x.name }))
  const title = s => question({ prompt: `Que veut dire le nom « ${s.name} » ?`, big: '📖', say: [fr(`Que veut dire le nom ${s.name} ?`)], info: `${s.name} (${s.nameAr}) : ${s.meaning}.` },
    s, content.surahs, x => ({ text: x.meaning }))
  const count = s => {
    const good = s.verses.length
    const items = shuffle([good, ...sample([3, 4, 5, 6, 7, 8].filter(n => n !== good), 2)])
    return { prompt: `Combien de versets y a-t-il dans la sourate ${s.name} ?`, big: '🔢', say: [fr(`Combien de versets y a-t-il dans la sourate ${s.name} ?`)], info: `${s.name} a ${good} versets.`, choices: items.map(n => ({ text: String(n) })), answer: items.indexOf(good) }
  }

  const withNext = shuffle(verses.filter(v => v.nextVerse))
  const any = shuffle(verses)
  const short = verses.filter(v => v.fr.length < 70)
  return {
    learn: surahs.flatMap(s => [
      { big: '📖', title: `Sourate ${s.name}`, ar: s.nameAr, fr: `« ${s.meaning} » · ${s.verses.length} versets. Écoute chaque verset et répète-le.${s.id === 1 ? '' : ' On commence toujours par « Bismillâhi r-Rahmâni r-Rahîm ».'}`, say: [fr(`Sourate ${s.name}. Écoute chaque verset et répète-le.`)] },
      ...verses.filter(v => v.s === s).map(v => ({ kicker: `${s.name} · verset ${v.n} sur ${s.verses.length}`, verse: v.ar, tr: v.tr, fr: v.fr, say: [audio(v)] })),
    ]),
    quiz: shuffle([meaning(any[0]), meaning(any[1]), next(withNext[0]), next(withNext[1]), title(surahs[0])]),
    pairs: sample(short, 5).map(v => ({ left: v.tr, sub: v.ar, right: v.fr, say: [audio(v)] })),
    gates: [next(withNext[2]), surahs.length > 1 ? which(any[2]) : meaning(any[2]), next(withNext[3])],
    boss: shuffle([meaning(any[3]), meaning(any[4]), next(withNext[4] || withNext[0]), count(surahs[surahs.length - 1])]),
  }
}

const flip = map => map.map(r => r.split('').reverse().join(''))
const M = content.maps

export const worlds = [
  {
    id: 'arabe', title: 'La Caverne des Lettres', subtitle: 'Arabe', guide: 'nour', guideName: 'Nour', color: '#FFD23F', wall: '🪨', compassLang: 'ar',
    hello: 'Je suis Nour ! Viens découvrir les lettres arabes, puis lire tes premiers mots.',
    levels: [
      { title: 'Alif → Hâ', sticker: '🐪', map: M[0], build: () => arabicLevel(0, 6), boss: { emoji: '🐪', name: 'Zouzou le dromadaire', text: 'J\'ai perdu mes lettres dans le sable. Tu m\'aides à les retrouver ?' } },
      { title: 'Khâ → Sîn', sticker: '🐸', map: M[1], build: () => arabicLevel(6, 12), boss: { emoji: '🐸', name: 'Fifi la grenouille', text: 'Mes nénuphars ont besoin de lettres pour flotter. Tu m\'aides ?' } },
      { title: 'Shîn → ʿAyn', sticker: '🐢', map: M[2], build: () => arabicLevel(12, 18), boss: { emoji: '🐢', name: 'Papi Tortue', text: 'Je suis lent, lent… Aide-moi à ranger mes lettres !' } },
      { title: 'Ghayn → Lâm', sticker: '🐝', map: flip(M[0]), build: () => arabicLevel(18, 23), boss: { emoji: '🐝', name: 'Bibi l\'abeille', text: 'Chaque fleur a sa lettre. Tu m\'aides à butiner ?' } },
      { title: 'Mîm → Yâ', sticker: '🐲', map: flip(M[1]), build: () => arabicLevel(23, 28), boss: { emoji: '🐲', name: 'Dodo le gentil dragon', text: 'Je garde le trésor des lettres, mais j\'ai tout mélangé. Au secours !' } },
      { title: 'Je lis des mots · 1', sticker: '🐿️', map: M[3], build: () => readingLevel(0, 7), boss: { emoji: '🐿️', name: 'Noisette l\'écureuil', text: 'Oh non ! Mes mots sont cassés en petits morceaux. Tu m\'aides à les recoller ?' } },
      { title: 'Je lis des mots · 2', sticker: '🦔', map: M[4], build: () => readingLevel(7, 14), boss: { emoji: '🦔', name: 'Piko le hérisson', text: 'Mes lettres se sont détachées en roulant. Tu les remets dans l\'ordre ?' } },
      { title: 'Je lis des mots · 3', sticker: '🐨', map: flip(M[2]), build: () => readingLevel(14, 21), boss: { emoji: '🐨', name: 'Koko le koala', text: 'Je me suis endormi et mes mots se sont mélangés. Tu m\'aides ?' } },
      { title: 'Je lis des mots · 4', sticker: '🦩', map: flip(M[4]), build: () => readingLevel(21, 28), boss: { emoji: '🦩', name: 'Rosa le flamant rose', text: 'J\'écris une lettre à mes amis, mais tout est en désordre. Au secours !' } },
    ],
  },
  {
    id: 'anglais', title: 'L\'Île des Mots', subtitle: 'Anglais', guide: 'leo', guideName: 'Leo', color: '#2EC4F1', wall: '🌴', compassLang: 'en',
    hello: 'Hello ! Je suis Leo. On apprend l\'anglais en s\'amusant ?',
    levels: [
      { title: 'Animals', sticker: '🦜', map: M[2], build: () => englishLevel(content.englishAnimals, w => `Where is the ${w.en}?`), boss: { emoji: '🦜', name: 'Coco le perroquet', text: 'J\'ai oublié le nom de mes amis en anglais. Tu me les rappelles ?' } },
      { title: 'Colours', sticker: '🦎', map: M[3], build: () => englishLevel(content.englishColours, w => `Find the colour ${w.en}!`), boss: { emoji: '🦎', name: 'Camille le caméléon', text: 'Je change tout le temps de couleur, mais j\'oublie leur nom en anglais !' } },
      { title: 'Numbers', sticker: '🐙', map: flip(M[4]), build: () => englishLevel(content.englishNumbers, w => `Find number ${w.en}!`), boss: { emoji: '🐙', name: 'Octo la pieuvre', text: 'Aide-moi à compter mes bras en anglais, je m\'emmêle !' } },
      { title: 'Food', sticker: '🐻', map: flip(M[3]), build: () => englishLevel(content.englishFood, w => `Where is the ${w.en}?`), boss: { emoji: '🐻', name: 'Teddy l\'ourson gourmand', text: 'J\'ai faim ! Mais je ne sais pas demander à manger en anglais…' } },
      { title: 'Little phrases', sticker: '🐧', map: M[4], build: phraseLevel, boss: { emoji: '🐧', name: 'Pingo le pingouin', text: 'Je veux me faire des amis anglais. Apprends-moi à être poli !' } },
    ],
  },
  {
    id: 'islam', title: 'Le Jardin des Prophètes', subtitle: 'Islam', guide: 'hakim', guideName: 'Hakim', color: '#5BD45B', wall: '🌳', compassLang: 'ar',
    hello: 'As-salâmu ʿalaykum ! Je suis Hakim. Découvrons ensemble les mots du cœur.',
    levels: [
      { title: 'Les mots du cœur', sticker: '🐜', map: flip(M[2]), build: () => qaLevel(content.islamQuestions, content.islamPairs), boss: { emoji: '🐜', name: 'Mimi la petite fourmi', text: 'Je veux être polie avec tout le monde. Tu m\'apprends les beaux mots ?' } },
      { title: 'Les 5 piliers', sticker: '🕊️', map: M[0], build: () => qaLevel(content.pillarsQuestions, content.pillarsPairs, content.pillarsCards), boss: { emoji: '🕊️', name: 'Salam la colombe', text: 'Je porte les 5 piliers sur mes ailes, mais je les ai mélangés. Tu m\'aides ?' } },
      { title: 'Sourate Al-Fâtiha', sticker: '🦋', map: M[4], build: () => surahLevel([1]), boss: { emoji: '🦋', name: 'Farah le papillon', text: 'Je voudrais bien connaître Al-Fâtiha. Tu m\'aides à la retenir ?' } },
      { title: 'Al-Ikhlâs et Al-Kawthar', sticker: '🐑', map: M[3], build: () => surahLevel([112, 108]), boss: { emoji: '🐑', name: 'Doudou l\'agneau', text: 'Deux petites sourates, et je les confonds encore. Tu me montres ?' } },
      { title: 'Al-Falaq et An-Nâs', sticker: '🐦', map: flip(M[1]), build: () => surahLevel([113, 114]), boss: { emoji: '🐦', name: 'Zaki le moineau', text: 'Avant de dormir, j\'aime réciter Al-Falaq et An-Nâs. On révise ensemble ?' } },
    ],
  },
]

export const compassWords = content.compass
