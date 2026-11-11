# Little Heroes Academy — instructions pour Claude Code

Jeu éducatif pour enfants de 6 à 10 ans (petits-enfants du propriétaire du projet) : arabe, anglais, islam. Vue 3 + Vite + Bootstrap 5, 100 % dans le navigateur, sans serveur ni compte.

## Lis ces documents, dans cet ordre

1. `CAHIER_DES_CHARGES.md` : ce que le jeu doit être (la référence)
2. `ROADMAP.md` : les grandes étapes, dans l'ordre
3. `TODO.md` : les tâches concrètes à faire maintenant
4. `README.md` : fichiers, commandes, comment modifier le contenu
5. `PROMPT_LANCEMENT.md` : le prompt de départ, avec la méthode de travail

## Commandes

- `npm install` puis `npm run dev` : développement sur http://localhost:5173
- `npm run build` : crée `dist/` (à déposer sur Netlify ou GitHub Pages)
- Après chaque changement, `npm run build` doit passer sans erreur.
- `npm test` : tests unitaires (Vitest) puis parcours dans le navigateur (Playwright). Doit passer aussi. Sans Chromium de Playwright : `PW_CHANNEL=chrome npm run test:e2e`. Tous les niveaux : `E2E_ALL=1`. Voir README, section « Tests ».

## Règles absolues

- **Ton positif** : jamais de « perdu », de buzzer ou de mauvais point. Une mauvaise réponse donne « Presque ! Essaie encore ! » et l'enfant recommence. Pas de chronomètre.
- **Vie privée** : aucune publicité, aucun traqueur, aucun appel à un site extérieur (polices et librairies sont embarquées dans le build), aucune donnée personnelle. Seul `localStorage` est utilisé.
- **Respect religieux** : aucune image de prophète (ni dessin, ni emoji de visage). Les personnages historiques restent symboliques. Le texte du Coran n'est **jamais retapé à la main** : il vient du paquet `quran-json`. Tout contenu religieux nouveau (sens, histoires) est signalé dans le résumé de la tâche pour **relecture par un adulte** avant d'être donné aux enfants.
- **Personnages originaux** : Nour (chatte), Leo (renard), Hakim (hibou) sont les nôtres. Ne jamais copier ni imiter de façon reconnaissable des personnages protégés (Tom & Jerry, Mario…). L'inspiration est le style cartoon, rien de plus.
- **Enfant d'abord** : gros boutons (au moins 48 px), texte lisible, contraste fort, utilisable au doigt sur tablette comme à la souris.
- **Ne rien promettre sur le son** : tu ne peux pas écouter. Le son est vérifié par un humain sur une vraie tablette.

## Architecture (résumé)

- `src/content.json` : tout le contenu pédagogique. Ajouter mots et questions ici, pas dans le code.
- `src/levels.js` : transforme le contenu en mondes, niveaux et épreuves. Un niveau = `learn` (facultatif), `quiz` (5), `pairs` (5), `gates` (3), `boss` (4 questions) ou `builder` (4 mots, niveaux de lecture).
- `src/App.vue` : écrans, score, étoiles, déblocage, espace parent.
- `src/components/` : Mascot, QuestionCard, QuizGame, MatchGame, MazeGame, LearnCards, WordBuilder.
- `src/audio.js` : effets (Web Audio), voix (Web Speech API), récitations mp3 optionnelles `public/audio/SSSVVV.mp3`.
- `src/store.js` : sauvegarde dans `localStorage` (clé `little-heroes-academy-v1`).
- Points : +10 du premier coup, +5 sinon, +5 toutes les 3 bonnes de suite, +5 par étoile ramassée, +50 par niveau terminé. Étoiles : 3 si ≥ 85 % réussi du premier coup, 2 si ≥ 60 %, sinon 1.

## Pièges connus

- Dans `islamQuestions` et `pillarsQuestions`, **la bonne réponse est toujours la première** de `choices` (le code mélange).
- Une carte (`maps`) fait 7 lignes de 9 caractères : `#` mur, `.` chemin, `S` départ, `G` trésor, `A` `B` `C` portes, `D` boussole, `*` étoile. Tout doit être atteignable depuis `S` (vérifier après chaque nouvelle carte).
- `scripts/add-content.mjs` a servi **une seule fois** à injecter du contenu et le texte des sourates. **Ne pas le relancer** : il écraserait les modifications faites à la main dans `englishColours`, `englishFood`, `englishNumbers`, `englishPhrases`, `pillars*` et `surahs`. Pour ajouter une sourate, écrire un script séparé et nouveau.
- Le texte arabe affiché garde les signes de récitation (police Amiri Quran). Pour la voix de synthèse, `forVoice()` dans `levels.js` les retire.
- Les chaînes arabes avec voyelles (`vow`) et sans voyelles (`ar`) sont deux champs distincts dans `letters[].word`. Le jeu de reconstruction (`WordBuilder.vue`) travaille sur `ar` lettre par lettre.
- `src/audio.js` contient du code `window.claude…` : il ne sert que dans la version de démonstration hébergée par Claude. Il est inoffensif ailleurs, mais peut être supprimé (voir TODO).
- Vérifier chaque niveau à la main ne suffit pas : lancer l'outil de génération de niveaux (voir TODO, tâche « tests ») ou rejouer le niveau entier.

## Méthode de travail

- Une tâche à la fois, tirée de `TODO.md`, dans l'ordre. Cocher la case quand c'est fini et ajouter ce qui a été découvert.
- Un commit Git par tâche, message en français à l'impératif court (« Ajoute le niveau des voyelles courtes »).
- Avant une grosse modification : `git switch -c nom-court`.
- Toujours tester en jouant : le niveau modifié doit être terminable de bout en bout (quiz, association, carte, ami à aider).
- En cas de doute sur la pédagogie ou le contenu religieux : **poser la question au propriétaire**, ne pas inventer.
- Expliquer simplement, comme à un débutant motivé. Pas de code inutile.
