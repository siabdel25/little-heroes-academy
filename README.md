# Little Heroes Academy

Jeu éducatif (arabe, anglais, islam) pour enfants de 6 à 10 ans.
Vue 3 + Vite + Bootstrap 5, 100 % dans le navigateur, sans serveur ni compte. Version 0.3.

## Les documents du projet

| Fichier | À quoi il sert |
|---|---|
| `MISE_EN_ROUTE.md` | Guide pas à pas : installer, jouer, tester sur tablette, travailler avec Claude Code |
| `CAHIER_DES_CHARGES.md` | Ce que le jeu doit être : objectifs, mécaniques, contenu, règles |
| `ROADMAP.md` | Les grandes étapes (v0.4 → v1.0) dans l'ordre |
| `TODO.md` | Les tâches concrètes, cochables |
| `CLAUDE.md` | Les instructions lues automatiquement par Claude Code |
| `PROMPT_LANCEMENT.md` | Les prompts à coller dans Claude Code |

## Continuer avec Claude Code

```bash
git init && git add . && git commit -m "Version de départ"
npm install
claude            # puis coller le « Prompt 1 » de PROMPT_LANCEMENT.md
```

## Lancer le jeu

```bash
npm install
npm run dev      # ouvre http://localhost:5173
npm run build    # crée le dossier dist/ à déposer sur Netlify ou GitHub Pages
```

## Architecture des fichiers

```
index.html              page d'accueil (charge la police et l'application)
src/
├── main.js             démarre Vue et charge Bootstrap + le thème
├── App.vue             écrans (accueil, monde, épreuves, résultat, espace parent) et score
├── content.json        TOUT le contenu pédagogique : lettres, mots, questions, cartes
├── levels.js           fabrique les mondes, niveaux et épreuves à partir de content.json
├── store.js            sauvegarde (points, étoiles, réglages) dans localStorage
├── audio.js            effets sonores (Web Audio), voix (Web Speech API), récitations mp3
├── game.css            thème cartoon (couleurs vives, gros boutons)
└── components/
    ├── Mascot.vue      Nour la chatte, Leo le renard, Hakim le hibou (SVG)
    ├── QuestionCard.vue une question à 3 gros boutons, « essaie encore » sans échec
    ├── LearnCards.vue  étape « J'apprends » : cartes à écouter et répéter
    ├── WordBuilder.vue reconstruire un mot arabe lettre par lettre (niveaux de lecture)
    ├── QuizGame.vue    série de questions ; sert aussi pour le « boss amical »
    ├── MatchGame.vue   jeu d'association (lettre ↔ son, image ↔ mot)
    └── MazeGame.vue    carte au trésor : portes à énigmes + boussole magique
```

## Ce que contient le jeu

- **Monde 1 – La Caverne des Lettres (arabe)** : 9 niveaux. Niveaux 1 à 5 : les 28 lettres. Niveaux 6 à 9 « Je lis des mots » : 28 mots entiers à décomposer en lettres, reconnaître à l'écoute et reconstruire lettre par lettre.
- **Monde 2 – L'Île des Mots (anglais)** : animaux, couleurs, nombres de 1 à 10, nourriture, petites phrases.
- **Monde 3 – Le Jardin des Prophètes (islam)** : les mots du cœur, les 5 piliers, puis les sourates Al-Fâtiha, Al-Ikhlâs, Al-Kawthar, Al-Falaq et An-Nâs.
- Chaque niveau = 4 épreuves : quiz, association, carte au trésor, ami à aider. Les niveaux avec des choses à retenir (sourates, piliers, phrases) commencent par une étape « J'apprends ».
- Points : +10 du premier coup, +5 sinon, +5 toutes les 3 bonnes réponses d'affilée, +5 par étoile ramassée, +50 par niveau.
- 1 à 3 étoiles par niveau, un autocollant par niveau terminé.
- Espace parent (protégé par une multiplication) : couper la voix, la voix de synthèse sur les versets ou les sons, débloquer tous les niveaux, remettre à zéro.

## Les sourates

- Le texte arabe vient du paquet npm `quran-json` (texte othmani de quranenc.com), copié tel quel par `scripts/add-content.mjs`. Il est affiché avec la police Amiri Quran, embarquée dans le jeu.
- La translittération et le « sens simple » en français sont rédigés pour des enfants : **à relire par un adulte** avant usage.
- **Récitation** : par défaut, les versets sont lus par la voix de synthèse du navigateur, qui ne respecte pas les règles de récitation. Pour une vraie récitation, déposez un mp3 par verset dans `public/audio/` (voir `public/audio/LISEZ-MOI.txt`) : le jeu le joue en priorité.

## Modifier le contenu

Tout est dans `src/content.json`.

- Ajouter un mot arabe à lire : dans `letters`, chaque lettre a un `word` (`ar` sans voyelles, `vow` avec voyelles, `tr`, `fr`, `emoji`).
- Ajouter un mot anglais : une ligne dans `englishAnimals`, `englishColours`, `englishFood`… (`en`, `fr`, `emoji`).
- Ajouter une question d'islam : une entrée dans `islamQuestions` ou `pillarsQuestions`. **La bonne réponse est toujours la première** de `choices` ; le jeu mélange à l'affichage.
- Dessiner une carte : 7 lignes de 9 caractères dans `maps`. `#` mur, `.` chemin, `S` départ, `G` trésor, `A` `B` `C` les 3 portes, `D` boussole, `*` étoile.
- Ajouter un niveau : une entrée dans `levels` d'un monde, dans `src/levels.js`.

## Tests

```bash
npm test                 # tout : tests unitaires puis parcours dans le navigateur
npm run test:unit        # Vitest : génère 300 fois chaque niveau, contrôle toutes les cartes (rapide)
npm run test:e2e         # Playwright : joue des niveaux de bout en bout dans un vrai navigateur
```

- `tests/` : génération des niveaux (5 quiz, 5 paires, 3 portes, 4 questions d'ami ou 4 mots, 3 choix sans doublon, bonne réponse valide) et cartes (7×9, symboles connus, tout atteignable depuis `S`, portes accessibles sans traverser le trésor).
- `e2e/` : un « joueur automatique » (`jeu.js`) joue chaque épreuve, y compris la carte au trésor (recherche de chemin, énigmes, boussole). Il vérifie aussi qu'il n'y a aucune erreur JavaScript ni appel vers un site extérieur.
- Première fois sur une machine : `npx playwright install chromium`. Pour utiliser le Google Chrome déjà installé : `PW_CHANNEL=chrome npm run test:e2e`.
- Par défaut, 7 niveaux sont joués (un par monde, plus un de chaque autre sorte d'épreuve). `E2E_ALL=1 npm run test:e2e` joue les 19 niveaux (environ 1 minute).
- Ces tests **ne vérifient ni le son, ni la voix, ni l'affichage sur tablette** : cela se contrôle à la main sur un vrai appareil.

## Mettre en ligne

`npm run build` crée `dist/`. Glissez ce dossier sur https://app.netlify.com/drop pour obtenir un lien à ouvrir sur la tablette. Le dossier `public/audio/` (récitations mp3) est inclus dans le build.

## Limites connues et suite

- **Voix arabe** : dépend des voix installées sur l'appareil. Sans voix arabe, le texte et la translittération restent affichés.
- **3D / Blender** : Blender ne tourne pas dans le navigateur. Le MVP est en 2D (SVG + CSS). Pour la 3D : modéliser dans Blender, exporter en `.glb`, afficher avec Three.js.
- **À faire** : voir `ROADMAP.md` et `TODO.md`.
