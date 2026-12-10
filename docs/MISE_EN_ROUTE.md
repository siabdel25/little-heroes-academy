# Guide de mise en route — Little Heroes Academy

Ce guide t'amène de zéro à « le jeu tourne, je l'ai essayé, je sais quoi faire ensuite ». Il correspond à la section A de `TODO.md` (dans ce dossier `docs/`).

## 1. Ce qu'il te faut

- **Node.js** (version 18 ou plus) et **npm**. Vérifie avec `node -v` et `npm -v`.
- **Git**.
- Un navigateur récent (Chrome, Firefox, Edge, Safari).
- **Claude Code** (commande `claude`) si tu veux te faire aider.

## 2. Premier commit propre

Le dépôt n'a encore aucun commit. Avant tout, on enregistre l'état de départ **sans** les fichiers inutiles.

1. Vérifie que `.gitignore` ignore au moins `node_modules/` et `dist/`. S'il n'existe pas, crée-le avec :

   ```
   node_modules/
   dist/
   ```

2. Le dossier contient `little-heroes-academy.zip` et un sous-dossier `little-heroes-academy/`, qui semblent être des copies. Vérifie leur contenu, puis sors-les du projet (ou ajoute-les à `.gitignore`) pour ne pas les versionner.
3. Fais le commit :

   ```bash
   git add .
   git commit -m "Version de départ"
   ```

## 3. Installer et lancer

```bash
npm install
npm run build     # doit se terminer sans erreur
npm run dev       # ouvre http://localhost:5173
```

- `npm run build` crée le dossier `dist/`. **Après chaque changement, il doit passer sans erreur.**
- `npm run dev` recharge la page automatiquement à chaque modification.

## 4. Jouer un niveau de chaque monde

Joue chaque niveau **en entier** : J'apprends (s'il existe), quiz, association, carte au trésor, ami à aider.

| Monde | Niveau à essayer | Guide |
|---|---|---|
| La Caverne des Lettres (arabe) | Un niveau de lettres | Nour 🐱 |
| L'Île des Mots (anglais) | Un niveau de vocabulaire | Leo 🦊 |
| Le Jardin des Prophètes (islam) | Un niveau de sourate ou de piliers | Hakim 🦉 |

À vérifier pendant le jeu :

- Une mauvaise réponse affiche « Presque ! Essaie encore ! » et laisse recommencer (jamais de « perdu »).
- Les boutons sont gros (au moins 48 px) et utilisables au doigt.
- La carte au trésor est terminable : les 3 portes s'ouvrent et le trésor est atteignable.
- Les points, les étoiles et l'autocollant apparaissent à la fin du niveau.
- Le jeu reste jouable si tu coupes le son.

Pense aussi à tester l'**espace parent** (protégé par une multiplication) : couper la voix, débloquer les niveaux, remettre à zéro.

## 5. Noter ce qui cloche

Écris chaque problème dans la section **« Retours des essais »** en bas de `TODO.md`, par exemple :

```
- [Arabe, niveau 3] Le bouton « réécouter » est trop petit en portrait.
```

Un problème = une ligne : où, quoi, sur quel appareil.

## 6. Essai sur une vraie tablette

Le son et la voix arabe ne se vérifient que sur un vrai appareil (un assistant ne peut pas les écouter).

1. Branche la tablette sur le même réseau Wi-Fi que l'ordinateur.
2. Le plus simple : `npm run docker:build` puis `docker run -d --name little-heroes -p 8080:8080 little-heroes-academy` et ouvre sur la tablette `http://ADRESSE-DE-L-ORDINATEUR:8080`. Le jeu s'y installe et fonctionne sans réseau (voir « Installer sur la tablette » dans le README).
3. Pour développer : `npm run dev -- --host` et l'adresse « Network » affichée (du type `http://192.168.x.x:5173`).
4. Ou fais `npm run build`, puis glisse `dist/` sur https://app.netlify.com/drop pour obtenir un lien.

À tester :

- Le son : effets, voix française, voix **arabe**, voix anglaise.
- Les boutons au doigt, en **portrait** et en **paysage**.
- L'affichage de l'arabe (police et voyelles).

Si la tablette n'a pas de voix arabe, le texte et la translittération restent affichés : note-le dans les retours.

## 7. Travailler avec Claude Code

Dans le dossier du projet :

```bash
claude
```

- **Première session** : colle le « Prompt 1 » de `PROMPT_LANCEMENT.md`.
- **Sessions suivantes** : colle le « Prompt 2 ».

Méthode, pour chaque tâche :

1. Une seule tâche de `TODO.md` à la fois, dans l'ordre.
2. Pour une grosse modification, une branche : `git switch -c nom-court`.
3. `npm run build` passe, et le niveau modifié se joue de bout en bout.
4. La case est cochée dans `TODO.md`.
5. Un commit en français à l'impératif (« Ajoute le niveau des voyelles courtes »).

## 8. Règles à ne jamais oublier

- **Ton positif** : pas de « perdu », pas de buzzer, pas de chronomètre.
- **Vie privée** : aucune pub, aucun traqueur, aucun appel réseau, aucune donnée personnelle. Seul `localStorage` est utilisé.
- **Respect religieux** : aucune image de prophète. Le texte du Coran vient de `quran-json`, jamais retapé à la main. Tout nouveau contenu religieux est **relu par un adulte** avant d'être donné aux enfants.
- **Personnages originaux** : Nour, Leo et Hakim sont les nôtres, sans copier de personnages protégés.
- **Ne pas relancer** `scripts/add-content.mjs` : il écraserait du contenu modifié à la main.

## 9. Et ensuite ?

Une fois la mise en route terminée, enchaîne dans l'ordre :

1. **Tests automatiques** (Vitest et Playwright) : tâche A2.
2. Corrections issues de l'essai sur tablette : tâche A3.
3. Nettoyage de `src/audio.js`, accessibilité, `npm run check:content`, PWA, mise en ligne.

Le détail est dans `TODO.md` ; la vue d'ensemble est dans `ROADMAP.md`.

## Check-list rapide

- [ ] `.gitignore` en place, premier commit fait
- [ ] `npm install` et `npm run build` passent
- [ ] Un niveau joué en entier dans chaque monde
- [ ] Espace parent testé
- [ ] Problèmes notés dans « Retours des essais »
- [ ] Essai sur tablette (son, voix arabe, boutons, portrait/paysage)
- [ ] Jeu installé sur l'écran d'accueil, relancé sans réseau
