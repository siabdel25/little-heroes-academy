# TODO — Little Heroes Academy

Prends les tâches **dans l'ordre**. Coche `[x]` quand c'est fini, un commit par tâche. Si une tâche est floue, pose la question au propriétaire.

Légende : 🔴 prioritaire · 🟡 important · 🟢 plus tard · 👤 demande une décision ou une vérification humaine

## A. Mise en route (v0.4)

- [x] 🔴 Lancer `npm install && npm run build`, lire le code, jouer un niveau de chaque monde. Noter tout ce qui cloche en bas de ce fichier. *(Fait : build OK, un niveau joué par monde ; seul `src/audio.js` a été relu en détail, le reste du code reste à découvrir au fil des tâches. Retours en bas de ce fichier.)*
- [x] 🔴 **Tests automatiques.** Ajouter Vitest (génération) et Playwright (parcours) :
  - générer 300 fois chaque niveau de chaque monde : 5 quiz, 5 paires, 3 portes, 4 questions du boss (ou 4 mots), 3 choix par question, pas de doublon, `answer` valide ;
  - parcours complet d'un niveau par monde (quiz, association, carte avec recherche de chemin, boss) ;
  - vérifier que toutes les cartes de `maps` sont complètes depuis `S`.
  Brancher sur `npm test`.
  *(Fait, branche `tests-auto`. `npm run test:unit` : 143 tests Vitest en 0,3 s (`tests/levels.test.js`, `tests/maps.test.js`). `npm run test:e2e` : 9 parcours Playwright en ~25 s (`e2e/`), ou les 19 niveaux avec `E2E_ALL=1` en ~1 min. `npm test` lance les deux. Les parcours vérifient aussi : aucune erreur JavaScript, aucun appel vers un site extérieur, « Presque ! Essaie encore ! » sans jamais « perdu », déblocage du niveau suivant et sauvegarde. Les tests ont été éprouvés en cassant volontairement le contenu et le code : ils échouent bien. Les 19 niveaux, jouables 300 fois chacun, n'ont révélé aucun défaut de génération.)*
- [ ] 🔴 👤 **Essai sur une vraie tablette** (propriétaire) : son, voix arabe, taille des boutons, portrait/paysage. Corriger ce qui ressort. Ajouter les retours dans la section « Retours des essais » plus bas.
- [x] 🟡 Nettoyer `src/audio.js` : retirer le code `window.claude…` (voix de la démo hébergée) et garder Web Speech API. *(Fait, branche `nettoie-audio` : plus aucune référence à `window.claude` dans `src/`. La voix passe uniquement par la Web Speech API ; le son reste à vérifier sur tablette.)*
- [ ] 🟡 Détecter l'absence de voix arabe (`speechSynthesis.getVoices()`) et l'indiquer au parent dans l'espace parent (« Pas de voix arabe sur cet appareil »), sans jamais gêner l'enfant : le texte et la translittération restent affichés.
- [ ] 🟡 Clavier et accessibilité : focus visible, `aria-label` sur tous les boutons-icônes, ordre de tabulation logique, test avec `prefers-reduced-motion`.
- [ ] 🟡 Script de contrôle du contenu (`npm run check:content`) : champs obligatoires présents dans `content.json`, pas de doublon dans les `choices`, chaque verset a son texte arabe, sa translittération et son sens.
- [ ] 🟡 **PWA hors-ligne** : manifeste + service worker (via `vite-plugin-pwa`), icône, « ajouter à l'écran d'accueil ». Vérifier que le jeu marche sans réseau après la première visite.
- [ ] 🟡 Publier sur Netlify ou GitHub Pages (`base: './'` est déjà réglé dans `vite.config.js`). Ajouter la procédure au README.
- [ ] 🟢 Mettre en place Prettier + ESLint (config simple, sans tout reformater d'un coup).

## B. Arabe plus fin (v0.5)

- [ ] 🔴 **Niveau « voyelles courtes »** avant « Je lis des mots » : fatha, kasra, damma, soukoun, avec une consonne et des exemples audio (ba, bi, bou…). Cartes « J'apprends », quiz « quelle syllabe entends-tu ? », association syllabe ↔ son. Ajouter les données dans `content.json`.
- [ ] 🟡 Formes des lettres (début, milieu, fin) : cartes « J'apprends » puis quiz.
- [ ] 🟡 Passer de 28 à 60 mots à lire (2 ou 3 mots de plus par niveau de lecture, ou 2 niveaux de plus). 👤 Valider la liste des mots avec le propriétaire.
- [ ] 🟢 Écriture : tracer une lettre au doigt (canvas), avec guide pointillé.

## C. Plus de contenu (v0.6)

- [ ] 🟡 **Anglais** : monter à 100 mots (maison, famille, corps, vêtements, école, météo…) et 20 phrases. Un nouveau niveau par thème dans `levels` du monde 2.
- [ ] 🟡 **Valeurs de l'islam** : 10 valeurs (partage, respect, patience, honnêteté, politesse, gratitude…) en petites situations « Que fais-tu ? » à 3 choix. 👤 Relecture par un adulte.
- [ ] 🟡 **Histoires de prophètes** (Adam, Nuh, Ibrahim, Moussa, Muhammad ﷺ) : un niveau par histoire, 6 à 8 courtes cartes de texte à écouter, **sans aucune image de prophète** (décors, animaux, symboles seulement), puis quiz sur le récit. 👤 Texte soumis au propriétaire avant intégration.
- [ ] 🟡 5 sourates de plus (10 au total, par exemple Al-Masad, An-Nasr, Al-Kâfirûn, Al-Mâʿûn, Quraysh) en s'appuyant sur `quran-json`. Écrire un **nouveau** script (ne pas relancer `scripts/add-content.mjs`).
- [ ] 🟡 👤 Récitations mp3 des versets dans `public/audio/` (propriétaire ou source libre de droits clairement licenciée). Vérifier le nommage `SSSVVV.mp3`.
- [ ] 🟢 Comptines anglaises : paroles **originales** ou libres de droits seulement.

## D. Envie de revenir (v0.7)

- [ ] 🟡 Badges et cartes de personnages à collectionner (déblocage par points, étoiles, séries).
- [ ] 🟡 Défi du jour : 3 questions tirées au hasard dans les niveaux terminés, série de jours consécutifs.
- [ ] 🟡 Musique d'ambiance douce, bouton pour couper, réglage dans l'espace parent. Musique libre de droits ou fabriquée en Web Audio.
- [ ] 🟢 Écran de victoire plus festif, mini-animations des mascottes (Nour, Leo, Hakim), nouvelles mascottes secondaires.

## E. Voix de l'enfant (v0.8)

- [ ] 🟢 👤 **Décision** : reconnaissance vocale du navigateur (Web Speech Recognition, simple mais dépend de l'appareil et du réseau) ou modèle local type Whisper (hors-ligne, mais ~80 Mo à télécharger). Proposer un comparatif court au propriétaire avant de coder.
- [ ] 🟢 Mini-jeu de prononciation : l'enfant dit un mot, tolérance sur les petites erreurs, félicitation s'il est proche, jamais de rejet sec. Repli au clic sans micro.

## F. Dette technique connue

- [ ] 🟡 `scripts/add-content.mjs` est un script « une fois pour toutes » qui peut écraser du contenu : le déplacer dans `scripts/archive/` avec un message d'avertissement en tête, ou le supprimer une fois les tests en place.
- [ ] 🟡 Réduire le nombre de fichiers de polices (une quinzaine dans `dist/assets`) à ce qui est vraiment utilisé (`latin-ext` probablement inutile).
- [ ] 🟡 Le jeu de la carte (`MazeGame.vue`) ne gère que les flèches du clavier et les boutons : ajouter le balayage tactile (swipe).
- [ ] 🟢 Extraire les textes français de l'interface dans un fichier `src/i18n.js` si l'interface doit un jour changer de langue.

## G. Idées à discuter (ne pas commencer sans accord)

- 🟢 👤 3D (course ou carte) avec Three.js et des modèles Blender `.glb` : seulement après v1.0.
- 🟢 👤 Profils de plusieurs enfants sur le même appareil.

## Retours des essais (à remplir)

### Essai sur ordinateur (tâche A1, navigateur piloté, pas de son ni de tablette)

Niveaux joués de bout en bout : Anglais « Animals », Arabe « Alif → Hâ », Islam « Les mots du cœur ». Quiz, association, carte au trésor (3 portes + trésor) et ami à aider se terminent ; écran de fin, points, étoiles et autocollant corrects ; sauvegarde `localStorage` correcte. Aucune erreur JavaScript relevée. « Presque ! Essaie encore ! » s'affiche bien, sans mauvais point.

À vérifier ou à corriger :

- [ ] 🟡 « Les mots du cœur » (Islam, niveau 1) : pas d'étape « J'apprends » et le quiz commence par « Combien y a-t-il de piliers ? » (qui relève du niveau suivant). Voulu ou à rééquilibrer ?
- [ ] 🟢 Carte d'anglais : deux palmiers ont une teinte bleu foncé (ligne 3, colonnes 4 et 6 de la carte) au lieu du marron. Voulu ? À regarder dans `MazeGame.vue` et `maps`.
- [ ] 🟢 Liste des niveaux : « ⭐⭐⭐ » s'affiche avant tout jeu. Vérifier que ce sont bien des étoiles grisées (0 étoile gagnée).
- [ ] 🟢 Test automatique à prévoir (tâche A2) : sur la carte arabe, la dernière porte n'est atteignable qu'en contournant le trésor. Le test de parcours doit donc interdire la case `G` tant que les 3 portes ne sont pas ouvertes.
- [ ] 🟢 Le navigateur de test s'est fermé deux fois pendant les essais (`Target closed`), sans erreur du jeu constatée. À surveiller lors des tests Playwright.
- [ ] 👤 Contenu religieux nouveau à relire par un adulte : définitions des mots du cœur (Al-hamdu lillah, In shâ’ Allah, Bismillah, As-salâmu ʿalaykum), les 5 piliers, les noms des 5 prières, et la phrase « La première sourate du Coran s'appelle Al-Fâtiha ». Le reste du monde Islam n'a pas été relu.

Non vérifié (à faire avec la tâche « Essai sur une vraie tablette ») : son des effets, voix française / arabe / anglaise, taille des boutons au doigt, portrait et paysage.
