// Ajoute au content.json : anglais (niveaux 2-5), piliers, sourates.
// Le texte arabe des sourates vient du paquet npm « quran-json » (texte othmani, quranenc.com).
import fs from 'fs'
const qdir = process.argv[2]
const file = new URL('../src/content.json', import.meta.url)
const c = JSON.parse(fs.readFileSync(file))

c.englishColours = [
  { en: 'red', fr: 'rouge', emoji: '🔴' }, { en: 'blue', fr: 'bleu', emoji: '🔵' },
  { en: 'green', fr: 'vert', emoji: '🟢' }, { en: 'yellow', fr: 'jaune', emoji: '🟡' },
  { en: 'orange', fr: 'orange', emoji: '🟠' }, { en: 'purple', fr: 'violet', emoji: '🟣' },
  { en: 'black', fr: 'noir', emoji: '⚫' }, { en: 'brown', fr: 'marron', emoji: '🟤' },
]
c.englishNumbers = ['one:un', 'two:deux', 'three:trois', 'four:quatre', 'five:cinq', 'six:six', 'seven:sept', 'eight:huit', 'nine:neuf', 'ten:dix']
  .map((s, i) => ({ en: s.split(':')[0], fr: s.split(':')[1], emoji: String(i + 1) }))
c.englishFood = [
  { en: 'apple', fr: 'pomme', emoji: '🍎' }, { en: 'banana', fr: 'banane', emoji: '🍌' },
  { en: 'bread', fr: 'pain', emoji: '🍞' }, { en: 'milk', fr: 'lait', emoji: '🥛' },
  { en: 'water', fr: 'eau', emoji: '💧' }, { en: 'egg', fr: 'œuf', emoji: '🥚' },
  { en: 'cheese', fr: 'fromage', emoji: '🧀' }, { en: 'rice', fr: 'riz', emoji: '🍚' },
]
c.englishPhrases = [
  { en: 'Hello!', fr: 'Bonjour !', emoji: '👋' }, { en: 'Goodbye!', fr: 'Au revoir !', emoji: '🚪' },
  { en: 'Thank you!', fr: 'Merci !', emoji: '🙏' }, { en: 'Please.', fr: 'S\'il te plaît.', emoji: '🥺' },
  { en: 'How are you?', fr: 'Comment vas-tu ?', emoji: '🤔' }, { en: 'I am happy.', fr: 'Je suis content.', emoji: '😀' },
  { en: 'Good night!', fr: 'Bonne nuit !', emoji: '🌙' }, { en: 'I love you.', fr: 'Je t\'aime.', emoji: '❤️' },
]

c.pillarsCards = [
  { big: '🤍', title: 'Ash-Shahâda', ar: 'الشهادة', fr: '1er pilier : l\'attestation de foi. On dit qu\'il n\'y a qu\'un seul Dieu, Allah, et que Muhammad ﷺ est Son messager.' },
  { big: '🕌', title: 'As-Salât', ar: 'الصلاة', fr: '2e pilier : la prière. On prie 5 fois par jour.' },
  { big: '🤲', title: 'Az-Zakât', ar: 'الزكاة', fr: '3e pilier : l\'aumône. On donne une part de son argent aux pauvres.' },
  { big: '🌙', title: 'As-Sawm', ar: 'الصوم', fr: '4e pilier : le jeûne du mois de Ramadan.' },
  { big: '🕋', title: 'Al-Hajj', ar: 'الحج', fr: '5e pilier : le pèlerinage à La Mecque, pour ceux qui le peuvent.' },
]
c.pillarsPairs = [
  { left: 'Ash-Shahâda', leftAr: 'الشهادة', right: '🤍 l\'attestation de foi' },
  { left: 'As-Salât', leftAr: 'الصلاة', right: '🕌 la prière' },
  { left: 'Az-Zakât', leftAr: 'الزكاة', right: '🤲 l\'aumône' },
  { left: 'As-Sawm', leftAr: 'الصوم', right: '🌙 le jeûne' },
  { left: 'Al-Hajj', leftAr: 'الحج', right: '🕋 le pèlerinage' },
]
c.pillarsQuestions = [
  { q: 'Quel est le premier pilier de l\'islam ?', choices: ['L\'attestation de foi', 'La prière', 'Le jeûne'], ar: 'الشهادة', info: 'En arabe : Ash-Shahâda.' },
  { q: 'Comment s\'appelle la prière en arabe ?', choices: ['As-Salât', 'Az-Zakât', 'Al-Hajj'], ar: 'الصلاة', info: 'La prière est le 2e pilier.' },
  { q: 'Que veut dire « Az-Zakât » ?', choices: ['Donner aux pauvres', 'Partir en voyage', 'Se coucher tôt'], ar: 'الزكاة', info: 'On donne une part de son argent à ceux qui en ont besoin.' },
  { q: 'Comment s\'appelle le jeûne en arabe ?', choices: ['As-Sawm', 'As-Salât', 'Ash-Shahâda'], ar: 'الصوم', info: 'On jeûne pendant le mois de Ramadan.' },
  { q: 'Où vont les musulmans pour le pèlerinage ?', choices: ['À La Mecque', 'À la plage', 'À la montagne'], ar: 'الحج', info: 'Le pèlerinage s\'appelle Al-Hajj.' },
  { q: 'Quelle est la première prière de la journée ?', choices: ['Fajr', 'Maghrib', 'ʿIshâ’'], info: 'Fajr se prie à l\'aube, avant le lever du soleil.' },
  { q: 'Quelle prière fait-on au coucher du soleil ?', choices: ['Maghrib', 'Fajr', 'Dhouhr'], info: 'Maghrib veut dire « le couchant ».' },
  { q: 'Quelle est la dernière prière de la journée ?', choices: ['ʿIshâ’', 'ʿAsr', 'Fajr'], info: 'ʿIshâ’ se prie la nuit.' },
  { q: 'Que fait-on avant la prière pour être propre ?', choices: ['Les ablutions', 'Du sport', 'La sieste'], info: 'Les ablutions s\'appellent « al-woudou’ ».' },
  { q: 'Vers quoi se tourne-t-on pour prier ?', choices: ['Vers la Kaaba', 'Vers la mer', 'Vers la lune'], info: 'La Kaaba se trouve à La Mecque. Cette direction s\'appelle la qibla.' },
]

// Translittération et sens simple, verset par verset (l'arabe est ajouté plus bas).
const S = [
  { id: 1, name: 'Al-Fâtiha', meaning: 'L\'Ouverture', v: [
    ['Bismillâhi r-Rahmâni r-Rahîm', 'Au nom d\'Allah, le Tout Miséricordieux, le Très Miséricordieux.'],
    ['Al-hamdu lillâhi Rabbi l-ʿâlamîn', 'Louange à Allah, le Seigneur des mondes.'],
    ['Ar-Rahmâni r-Rahîm', 'Le Tout Miséricordieux, le Très Miséricordieux.'],
    ['Mâliki yawmi d-dîn', 'Le Maître du Jour du Jugement.'],
    ['Iyyâka naʿbudu wa iyyâka nastaʿîn', 'C\'est Toi seul que nous adorons, et c\'est à Toi seul que nous demandons de l\'aide.'],
    ['Ihdinâ s-sirâta l-mustaqîm', 'Guide-nous sur le droit chemin.'],
    ['Sirâta lladhîna anʿamta ʿalayhim, ghayri l-maghdûbi ʿalayhim wa lâ d-dâllîn', 'Le chemin de ceux que Tu as comblés de bienfaits, pas de ceux qui ont mérité Ta colère, ni de ceux qui se sont égarés.'],
  ] },
  { id: 112, name: 'Al-Ikhlâs', meaning: 'La Foi pure', v: [
    ['Qul huwa llâhu ahad', 'Dis : Il est Allah, l\'Unique.'],
    ['Allâhu s-samad', 'Allah, Celui dont tout le monde a besoin.'],
    ['Lam yalid wa lam yûlad', 'Il n\'a pas eu d\'enfant et Il n\'est né de personne.'],
    ['Wa lam yakun lahu kufuwan ahad', 'Et personne n\'est égal à Lui.'],
  ] },
  { id: 108, name: 'Al-Kawthar', meaning: 'L\'Abondance', v: [
    ['Innâ aʿtaynâka l-kawthar', 'Nous t\'avons donné l\'Abondance.'],
    ['Fa-salli li-Rabbika wa-nhar', 'Alors prie pour ton Seigneur et offre un sacrifice.'],
    ['Inna shâni’aka huwa l-abtar', 'Celui qui te déteste, c\'est lui qui sera privé de tout bien.'],
  ] },
  { id: 113, name: 'Al-Falaq', meaning: 'L\'Aube', v: [
    ['Qul aʿûdhu bi-Rabbi l-falaq', 'Dis : je cherche protection auprès du Seigneur de l\'aube.'],
    ['Min sharri mâ khalaq', 'Contre le mal de ce qu\'Il a créé.'],
    ['Wa min sharri ghâsiqin idhâ waqab', 'Contre le mal de la nuit quand elle devient très noire.'],
    ['Wa min sharri n-naffâthâti fi l-ʿuqad', 'Contre le mal de celles qui soufflent sur les nœuds.'],
    ['Wa min sharri hâsidin idhâ hasad', 'Et contre le mal du jaloux quand il jalouse.'],
  ] },
  { id: 114, name: 'An-Nâs', meaning: 'Les Gens', v: [
    ['Qul aʿûdhu bi-Rabbi n-nâs', 'Dis : je cherche protection auprès du Seigneur des gens.'],
    ['Maliki n-nâs', 'Le Roi des gens.'],
    ['Ilâhi n-nâs', 'Le Dieu des gens.'],
    ['Min sharri l-waswâsi l-khannâs', 'Contre le mal du mauvais conseiller qui se cache.'],
    ['Alladhî yuwaswisu fî sudûri n-nâs', 'Celui qui chuchote dans le cœur des gens.'],
    ['Mina l-jinnati wa n-nâs', 'Qu\'il soit parmi les djinns ou parmi les gens.'],
  ] },
]
c.surahs = S.map(s => {
  const ch = JSON.parse(fs.readFileSync(`${qdir}/${s.id}.json`))
  if (ch.verses.length !== s.v.length) throw new Error('nombre de versets ' + s.id)
  return { id: s.id, name: s.name, nameAr: ch.name, meaning: s.meaning,
    verses: ch.verses.map((v, i) => ({ n: v.id, ar: v.text, tr: s.v[i][0], fr: s.v[i][1] })) }
})

c.maps.length = 3
c.maps.push(
  ['#########', '#S.D..#*#', '##.##.#.#', '#*.A#.B.#', '#.###D#.#', '#...C.#G#', '#########'],
  ['#########', '#..*#...#', '#.#.#.#.#', '#S#A..#D#', '#.#.#C#.#', '#D..#*BG#', '#########'],
)
fs.writeFileSync(file, JSON.stringify(c, null, 1).replace(/\n\s+(?=[^\n]*\}(,|\n))/g, m => m) + '\n')
for (const s of c.surahs) { console.log(s.id, s.name, s.nameAr); s.verses.forEach(v => console.log('  ', v.n, v.ar, [...v.ar].filter(ch => ch.codePointAt(0) >= 0x6d6 && ch.codePointAt(0) <= 0x6ed).map(ch => ch.codePointAt(0).toString(16)).join(','))) }
