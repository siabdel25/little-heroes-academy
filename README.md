# Little Heroes Academy

Jeu éducatif (arabe, anglais, islam) pour enfants de 6 à 10 ans.
Vue 3 + Vite + Bootstrap 5, 100 % dans le navigateur, sans serveur ni compte. Version 0.4 :
**installable sur la tablette** et **jouable sans réseau** (PWA), livrée dans une **image Docker**.

- En ligne : **https://heroes.dimatlas.com**
- Code : https://github.com/siabdel25/little-heroes-academy (public)
- Où en est le projet, en une page : **[HANDOFF.md](HANDOFF.md)**

![L'accueil sur ordinateur](docs/accueil-ordinateur.png)

## Les documents du projet

Le guide d'essai et toutes les consignes sont dans `docs/`. L'essentiel tient en une page : ce fichier.

| Fichier | À quoi il sert |
|---|---|
| `HANDOFF.md` | **Passation** : état actuel, ce qui tourne en ligne, ce qui reste à faire |
| `docs/DEPLOIEMENT.md` | **Mise en ligne sur un VPS Hostinger (Debian 13)** : Docker, nginx, https, tablette |
| `docs/MISE_EN_ROUTE.md` | Guide pas à pas : installer, jouer, tester sur tablette, travailler avec Claude Code |
| `docs/CAHIER_DES_CHARGES.md` | Ce que le jeu doit être : objectifs, mécaniques, contenu, règles |
| `docs/ROADMAP.md` | Les grandes étapes (v0.4 → v1.0) dans l'ordre |
| `docs/TODO.md` | Les tâches concrètes, cochables |
| `docs/PROMPT_LANCEMENT.md` | Les prompts à coller dans Claude Code |
| `CLAUDE.md` | Les instructions lues automatiquement par Claude Code |

## Continuer avec Claude Code

```bash
git clone https://github.com/siabdel25/little-heroes-academy.git
cd little-heroes-academy
npm install
claude            # puis coller le « Prompt 1 » de docs/PROMPT_LANCEMENT.md
```

## Lancer le jeu

```bash
npm install
npm run dev      # ouvre http://localhost:5173
npm run build    # crée le dossier dist/ : jeu complet + manifeste + service worker + icônes
npm run serve    # sert dist/ comme un vrai serveur sur http://localhost:4173
```

## Docker (version prête à donner)

```bash
npm run docker:build          # construit l'image (jeu construit, puis servi par nginx)
npm run docker:run            # démarre sur http://localhost:8080
# ou, en une commande :
docker compose up -d --build
```

- Depuis la tablette, ouvrir `http://ADRESSE-DE-L-ORDINATEUR:8080` (même réseau Wi-Fi).
- Le conteneur démarre sans privilèges (`USER nginx`), écoute sur le port 8080 et se déclare
  « healthy » quand la page répond. Un `docker compose down` l'arrête.
- La vérification complète : `PW_CHANNEL=chrome npm run test:docker`. Elle construit l'image,
  joue de vraies parties **dans le conteneur**, coupe le réseau pour vérifier le hors-ligne et
  contrôle les écrans de téléphone (320 px) et de tablette (aucun débordement, boutons ≥ 48 px).
- À savoir quand BuildKit n'est pas disponible (Docker Desktop absent) : `DOCKER_BUILDKIT=0 docker build -t little-heroes-academy .`.

## Mettre en ligne sur un VPS (Hostinger, Debian 13)

La procédure complète est dans **[docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md)** : compte et pare-feu,
Docker, projet, `docker-compose.prod.yml` (port 8080 lié à `127.0.0.1` seulement), nginx du VPS +
Certbot pour le https, installation sur la tablette, mises à jour et dépannage.

Le jeu tourne sur le VPS de `dimatlas.com`, dans `/opt/little-heroes`, à l'adresse
https://heroes.dimatlas.com (détails dans [HANDOFF.md](HANDOFF.md)).

```bash
# première installation (déjà faite)
git clone https://github.com/siabdel25/little-heroes-academy.git /opt/little-heroes && cd /opt/little-heroes
docker compose -f docker-compose.prod.yml up -d --build
cp deploy/nginx-vps.conf /etc/nginx/sites-available/heroes.dimatlas.com
ln -s ../sites-available/heroes.dimatlas.com /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx
certbot --nginx -d heroes.dimatlas.com

# chaque nouvelle version : pousser sur GitHub (main), puis sur le VPS
cd /opt/little-heroes && git pull && docker compose -f docker-compose.prod.yml up -d --build
```

## Installer sur la tablette (PWA)

Le jeu l'explique lui-même : bandeau « Installer Little Heroes » sur l'accueil (bouton « Installer »
sur Android, marche à suivre sur iPhone et iPad), et fiche complète dans l'espace parent.

1. Ouvrir le jeu **en https** dans le navigateur de la tablette (adresse du VPS, ou `http://localhost` en local : une page en simple http ne peut pas s'installer).
2. Menu du navigateur → **« Ajouter à l'écran d'accueil »** (Android/Chrome) ou **Partager → Sur l'écran d'accueil** (iPhone/iPad).
3. Le jeu s'ouvre en plein écran, avec l'icône de Nour. Après la première visite, il se lance **sans réseau**.

En ligne : `dist/` se dépose tel quel sur Netlify, GitHub Pages ou tout serveur statique ; le
manifeste et le service worker utilisent des chemins relatifs, donc un sous-dossier marche aussi.

## Architecture des fichiers

```
index.html              page d'accueil (icon, manifeste, thème de la PWA)
vite.config.js          construction + PWA (vite-plugin-pwa : manifeste, service worker)
public/icon.svg         icône de Nour ; icon-*.png et apple-touch-icon.png fabriqués par npm run icons
Dockerfile              image Docker : construction (Node), puis nginx qui sert dist/
nginx.conf              en-têtes (cache, sécurité), service worker et manifeste non mis en cache
nginx-securite.conf     en-têtes de sécurité (CSP : aucun appel extérieur, ni caméra ni micro)
docker-compose.yml      lancement en une commande (port 8080)
scripts/
├── serve-dist.mjs      petit serveur de dist/ avec les bons en-têtes (tests et essai tablette)
├── make-icons.mjs      fabrique les icônes PNG à partir de icon.svg
└── test-docker.mjs     construit et teste l'image de bout en bout
docs/                   cahier des charges, roadmap, TODO, guide, prompts, captures
src/
├── main.js             démarre Vue et charge Bootstrap + le thème
├── App.vue             écrans (accueil, monde, épreuves, résultat, espace parent) et score
├── content.json        TOUT le contenu pédagogique : lettres, mots, questions, cartes
├── levels.js           fabrique les mondes, niveaux et épreuves à partir de content.json
├── store.js            sauvegarde (points, étoiles, réglages) dans localStorage
├── audio.js            effets sonores (Web Audio), voix (Web Speech API), récitations mp3
├── share.js            partage : code d'invitation qui change tous les 3 jours, code PIN admin
├── game.css            thème cartoon (couleurs vives, gros boutons)
└── components/
    ├── Settings.vue    « Réglages » : QR code de partage (code admin) et « À propos » (version)
    ├── Mascot.vue      Nour la chatte, Leo le renard, Hakim le hibou (SVG)
    ├── QuestionCard.vue une question à 3 gros boutons, « essaie encore » sans échec
    ├── LearnCards.vue  étape « J'apprends » : cartes à écouter et répéter
    ├── WordBuilder.vue reconstruire un mot arabe lettre par lettre (niveaux de lecture)
    ├── QuizGame.vue    série de questions ; sert aussi pour le « boss amical »
    ├── MatchGame.vue   jeu d'association (lettre ↔ son, image ↔ mot)
    └── MazeGame.vue    carte au trésor : portes à énigmes + boussole magique
```

## Ce que contient le jeu

- **Monde 1 – La Caverne des Lettres (arabe)** : 10 niveaux. Niveaux 1 à 5 : les 28 lettres. Niveau 6 « Les petites voyelles » : fatha, kasra, damma et soukoun (`shortVowels` dans `content.json`). Niveaux 7 à 10 « Je lis des mots » : 28 mots entiers à décomposer en lettres, reconnaître à l'écoute et reconstruire lettre par lettre.
- **Monde 2 – L'Île des Mots (anglais)** : animaux, couleurs, nombres de 1 à 10, nourriture, petites phrases.
- **Monde 3 – Le Jardin des Prophètes (islam)** : les mots du cœur, les 5 piliers, puis les sourates Al-Fâtiha, Al-Ikhlâs, Al-Kawthar, Al-Falaq et An-Nâs.
- Chaque niveau = 4 épreuves : quiz (5 questions), association (5 paires), carte au trésor (3 portes) et ami à aider (4 questions, ou 5 quand le niveau a assez de contenu : islam et lecture de mots). Les niveaux avec des choses à retenir (sourates, piliers, phrases) commencent par une étape « J'apprends ».
- Points : +10 du premier coup, +5 sinon, +5 toutes les 3 bonnes réponses d'affilée, +5 par étoile ramassée, +50 par niveau.
- 1 à 3 étoiles par niveau, un autocollant par niveau terminé.
- Espace parent (protégé par une multiplication) : couper la voix, la voix de synthèse sur les versets ou les sons, débloquer tous les niveaux, remettre à zéro. Il indique aussi si l'appareil a une voix arabe (« Pas de voix arabe sur cet appareil », avec où en ajouter une sur Android et sur iPhone/iPad).
- **Réglages** (accueil, à côté de l'espace parent) : « À propos » affiche la version (celle de `package.json`) et la date de mise à jour ; « Partager le jeu » montre un QR code vers le jeu, derrière un **code PIN admin** (4 à 6 chiffres, choisi à la première ouverture, propre à chaque appareil, gardé en empreinte). Le lien porte un code `?invite=XXXX` qui change tous les 3 jours : ce n'est pas une protection (un ancien QR ouvre toujours le jeu). Code oublié : effacer les données du site dans le navigateur (la progression est effacée aussi). La remise à zéro de l'espace parent garde le code.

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
npm test                        # tout : tests unitaires puis parcours dans le navigateur
npm run test:unit               # Vitest : 300 générations de chaque niveau + toutes les cartes
npm run test:e2e                # Playwright : joue des niveaux entiers dans un vrai navigateur
PW_CHANNEL=chrome npm run test:e2e     # avec le Chrome déjà installé (Chromium absent)
E2E_ALL=1 PW_CHANNEL=chrome npm run test:e2e   # les 20 niveaux (environ 1 minute)
PW_CHANNEL=chrome npm run test:docker  # image Docker : parcours dedans, hors-ligne, écrans étroits
```

- `tests/` : génération des niveaux (5 quiz, 5 paires, 3 portes, 4 ou 5 questions d'ami ou 4 mots,
  3 choix sans doublon, bonne réponse valide, **aucune question en double dans une épreuve**) et
  cartes (7×9, symboles connus, tout atteignable depuis `S`, portes accessibles sans traverser le trésor).
  `voices.test.js` : recherche de la voix d'une langue ; `store.test.js` : décalage des étoiles à l'arrivée
  du niveau des voyelles, et choix des syllabes (même lettre, 3 voyelles).
- `e2e/` : un « joueur automatique » (`jeu.js`) joue chaque épreuve, y compris la carte au trésor.
  `pwa.spec.js` vérifie le manifeste et les icônes, le jeu **sans réseau après la première visite**,
  les libellés en petit, l'absence de défilement latéral et les boutons ≥ 48 px sur téléphone.
  `reglages.spec.js` vérifie la version affichée et que le QR code n'apparaît qu'avec le bon code admin.
  `voix.spec.js` simule un appareil avec ou sans voix arabe et vérifie le message de l'espace parent.
  Aucun appel vers un site extérieur ni erreur JavaScript n'est toléré (`fixtures.js`).
- Ces tests **ne vérifient ni le son, ni la voix, ni l'affichage d'une vraie tablette** : cela se
  contrôle à la main (`docs/MISE_EN_ROUTE.md`).

## Mettre en ligne (sans VPS)

`npm run build` crée `dist/`. Glissez ce dossier sur https://app.netlify.com/drop pour obtenir un lien à ouvrir sur la tablette. Le dossier `public/audio/` (récitations mp3) est inclus dans le build. Sur un serveur à soi, `nginx.conf` donne les en-têtes à reprendre (notamment `sw.js` non mis en cache). Pour un VPS Hostinger, voir [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md).

## Limites connues et suite

- **Voix arabe** : dépend des voix installées sur l'appareil. Sans voix arabe, le texte et la translittération restent affichés, et l'espace parent le signale. Sur une syllabe seule (« Les petites voyelles »), certaines voix lisent le nom de la lettre au lieu du son : à écouter sur l'appareil.
- **Sauvegarde** : les étoiles sont rangées par place du niveau (`arabe-5`). Insérer un niveau au milieu d'un monde demande de décaler les étoiles déjà gagnées (`migrate()` dans `src/store.js`).
- **Hors-ligne** : les récitations mp3 (`public/audio/*.mp3`) sont mises en cache dès qu'elles sont écoutées une fois ; sans elles, la voix de synthèse reste disponible ou le texte s'affiche.
- **3D / Blender** : Blender ne tourne pas dans le navigateur. Le MVP est en 2D (SVG + CSS). Pour la 3D : modéliser dans Blender, exporter en `.glb`, afficher avec Three.js.
- **À faire** : voir `docs/ROADMAP.md` et `docs/TODO.md`.
