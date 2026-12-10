# Passation — Little Heroes Academy

État du projet au **10 décembre 2026**, pour reprendre le travail (humain ou Claude Code) sans tout relire.
Les règles du projet sont dans `CLAUDE.md`, les tâches dans `docs/TODO.md`.

## Où en est le jeu

- **Version 0.4** : 3 mondes (arabe, anglais, islam), 19 niveaux, installable sur tablette et jouable sans réseau (PWA).
- **Code** : https://github.com/siabdel25/little-heroes-academy (public), branche `main`.
- **En ligne** : https://heroes.dimatlas.com (https Let's Encrypt, renouvelé automatiquement).
- **Tests** : `npm test` (143 tests unitaires + parcours Playwright), `E2E_ALL=1` pour les 19 niveaux,
  `PW_CHANNEL=chrome npm run test:docker` pour l'image Docker complète. Tout passe sur `main`.

## Dernières modifications (deuxième revue du code)

- Les 4 questions d'islam supprimées par erreur (piliers, prières, Ramadan, Coran) sont revenues au
  **niveau 2 « Les 5 piliers »**, texte d'origine inchangé. Le niveau 2 a 15 questions.
- Le quiz, les portes et l'ami ne reposent plus les mêmes questions (islam, sourates). Les tests le vérifient.
- Voix : une consigne en attente (Android) n'est plus lue après la réponse de l'enfant.
- Vieux iPad (Safari < 16) et écrans à encoche : affichage corrigé.
- Récitations mp3 : gardées hors-ligne après leur première écoute, plus de téléchargement global.

Le détail est dans `docs/TODO.md`, section « Revue du code et version Docker ».

## Habillage et installation (branche `design-marocain`)

- Bandeau du haut rouge → vert (motif de zellige, liseré or) et **emblème original** aux deux lionceaux
  (`src/components/Emblem.vue`). Ce n'est pas le blason royal : emblème d'État protégé, dont la devise
  est un verset du Coran (jamais retapé à la main dans ce projet).
- Pied de page : « © 2026 DimAtlas Digital Solutions · dimatlas.com », « Auteur : NACIME & LILA », sans lien cliquable.
- Bandeau « Installer Little Heroes » à l'accueil, et fiche complète dans l'espace parent : iPhone/iPad
  (Safari, Partager → Sur l'écran d'accueil) et Android (Chrome, Installer), avec l'icône telle qu'elle
  apparaît sur l'écran d'accueil (`src/components/InstallHelp.vue`, `src/install.js`).

## Mise en ligne (VPS de dimatlas.com)

Le VPS héberge aussi d'autres sites (`dimatlas.com`, `salawat`, `portail`, `docker`) : ne pas les toucher.

| Élément | Valeur |
|---|---|
| Dossier du projet | `/opt/little-heroes` (clone du dépôt GitHub) |
| Conteneur | `little-heroes`, image `little-heroes-academy:latest`, port `127.0.0.1:8080` |
| nginx du VPS | `/etc/nginx/sites-available/heroes.dimatlas.com` (copie de `deploy/nginx-vps.conf`), lien dans `sites-enabled/` |
| https | Certbot, comme les autres sites du VPS |
| Données côté serveur | aucune : la progression des enfants reste dans le navigateur (`localStorage`) |

**Mettre à jour le site** après un `git push` sur `main` :

```bash
cd /opt/little-heroes && git pull && docker compose -f docker-compose.prod.yml up -d --build
docker image prune -f      # de temps en temps
```

**Vérifier le site en ligne** depuis un ordinateur (parcours réels + hors-ligne) :

```bash
PLAYWRIGHT_TEST_BASE_URL=https://heroes.dimatlas.com PW_CHANNEL=chrome npx playwright test e2e/parcours.spec.js e2e/pwa.spec.js
```

**Vérifié par le propriétaire (10 déc. 2026)** : le son et les voix marchent bien sur Samsung (Android).

**Reste à faire** : 👤 sur iPhone/iPad, écouter le son et les voix ; sur Android et iPhone, vérifier que la marche
à suivre d'installation correspond aux menus, puis jouer en mode avion.

## Décisions en attente du propriétaire

- **Contenu religieux à relire par un adulte** : sens des beaux mots, piliers, noms des prières,
  phrases sur les sourates (tâche 👤 dans `docs/TODO.md`).
- **Niveau 1 d'islam** : 7 questions ajoutées et validées par le propriétaire (12 au total) ; chaque épreuve
  a désormais ses propres questions. Toute nouvelle question religieuse doit être validée de la même façon.
- **Essai sur une vraie tablette** : son et voix OK sur Samsung ; restent iPhone/iPad, taille des boutons, portrait et paysage.

## Pièges à connaître

- Ne **jamais** relancer `scripts/add-content.mjs` (écrase du contenu fait à la main).
- Dans `islamQuestions` et `pillarsQuestions`, la bonne réponse est toujours la **première** de `choices`.
- En shell, écrire `2>"/dev/null"` entre guillemets (voir `CLAUDE.md`).
- Le dépôt est **public** : n'y mettre ni adresse IP, ni clé, ni mot de passe, ni information sur les enfants.
