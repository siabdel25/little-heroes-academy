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
- [ ] 🔴 👤 **Essai sur une vraie tablette** (propriétaire) : son, voix arabe, taille des boutons, portrait/paysage. Corriger ce qui ressort. *(10 déc. 2026 : son et voix vérifiés sur Samsung (Android), ils marchent bien. Restent : boutons, portrait/paysage, iPhone/iPad.)* Ajouter les retours dans la section « Retours des essais » plus bas.
- [x] 🟡 Nettoyer `src/audio.js` : retirer le code `window.claude…` (voix de la démo hébergée) et garder Web Speech API. *(Fait, branche `nettoie-audio` : plus aucune référence à `window.claude` dans `src/`. La voix passe uniquement par la Web Speech API ; le son reste à vérifier sur tablette.)*
- [x] 🟡 Détecter l'absence de voix arabe (`speechSynthesis.getVoices()`) et l'indiquer au parent dans l'espace parent (« Pas de voix arabe sur cet appareil »), sans jamais gêner l'enfant : le texte et la translittération restent affichés. *(Fait, branche `voix-arabe` : `findVoice` et `voiceReport` dans `src/audio.js` (attend jusqu'à 1,5 s les voix tardives d'Android, accepte `ar-SA`, `ar_EG`, `AR`). L'espace parent affiche « Voix arabe disponible », « Pas de voix arabe sur cet appareil » avec où en ajouter une (Android, iPhone/iPad), ou « ce navigateur ne sait pas lire à voix haute ». Tests : `tests/voices.test.js`, `e2e/voix.spec.js` (fausses listes de voix). 👤 Les chemins des menus Android/iOS sont indicatifs : à vérifier sur les vrais appareils.)*
- [ ] 🟡 Clavier et accessibilité : focus visible (fait : contour sur `.btn-toon`), `aria-label` sur tous les boutons-icônes (fait), ordre de tabulation logique, test avec `prefers-reduced-motion` (fait dans `game.css`, non testé automatiquement). Reste : écoute au lecteur d'écran et relecture des images décoratives (`aria-hidden`).
- [ ] 🟡 Script de contrôle du contenu (`npm run check:content`) : champs obligatoires présents dans `content.json`, pas de doublon dans les `choices`, chaque verset a son texte arabe, sa translittération et son sens.
- [x] 🟡 **PWA hors-ligne** : manifeste + service worker (via `vite-plugin-pwa`), icône, « ajouter à l'écran d'accueil ». Vérifier que le jeu marche sans réseau après la première visite. *(Fait : `vite.config.js` (manifeste, précache de tout le jeu : 31 fichiers, 824 Kio), icône de Nour en SVG et PNG (`npm run icons`), `index.html` (thème, icône Apple). Testé dans un vrai Chrome : `e2e/pwa.spec.js` coupe le réseau après la première visite et relance une partie. Hors-ligne vérifié aussi sur l'image Docker.)*
- [x] 🟡 Procédure de mise en ligne (VPS Hostinger, Debian 13) : `docs/DEPLOIEMENT.md` (pare-feu, Docker, `docker-compose.prod.yml`, nginx du VPS + Certbot, tablette, mises à jour, dépannage), `deploy/nginx-vps.conf`. *(Fait. Chaîne vérifiée en local : `docker compose -f docker-compose.prod.yml` sain avec le port lié à `127.0.0.1`, nginx portier en https qui transmet au conteneur, service worker installé et **jeu relancé sans réseau** derrière ce portier. Reste à faire par le propriétaire : lancer les commandes sur son VPS avec son domaine.)*
- [x] 🔴 **Dépôt GitHub public et mise en ligne.** *(Fait le 10 déc. 2026 : https://github.com/siabdel25/little-heroes-academy, branche `main`. Sur le VPS de `dimatlas.com` : `/opt/little-heroes`, conteneur `little-heroes` sain sur `127.0.0.1:8080`, site nginx `heroes.dimatlas.com` à côté des autres sites, sans les toucher. Voir `HANDOFF.md`.)*
- [x] 🔴 **DNS et https.** *(Fait le 10 déc. 2026 : enregistrement A `heroes` créé par le propriétaire, certificat Let's Encrypt par `certbot --nginx` (renouvellement automatique), http redirigé vers https. Vérifié depuis l'extérieur : les parcours et les tests PWA (hors-ligne compris) passent contre https://heroes.dimatlas.com, et les autres sites du VPS répondent toujours.)*
- [ ] 🔴 👤 Installer le jeu sur la tablette depuis https://heroes.dimatlas.com et écouter le son et les voix. *(Son et voix : OK sur Samsung (Android), retour du propriétaire le 10 déc. 2026. Reste : vérifier que la marche à suivre d'installation correspond aux menus, sur Android et sur iPhone/iPad, et le son sur iPhone/iPad. 11 déc. 2026 : en ligne aussi, le message « voix arabe » de l'espace parent et le niveau « Les petites voyelles » : à écouter, voir « Essai sur téléphone ou tablette » plus bas.)*
- [x] 🟡 👤 **Niveau 1 d'islam** (« Les mots du cœur ») : 7 questions ajoutées (éternuer, remercier quelqu'un, Mâ shâ’ Allah, Subhân Allah, Astaghfirullah, Allâhu akbar, fin du repas), **proposées par Claude et validées par le propriétaire** le 10 déc. 2026 (une proposition, « Yarhamuk Allah », écartée). 12 questions : quiz, portes et ami ont chacun les leurs, vérifié par les tests.
- [ ] 🟢 👤 Les commits publics portent l'adresse e-mail de l'auteur : passer à l'adresse « noreply » de GitHub pour les prochains (`git config user.email`), si on préfère la masquer.
- [x] 🟡 **Habillage d'inspiration marocaine et aide à l'installation** (branche `design-marocain`, modèle : le bandeau et le pied de page de Salawat). Bandeau rouge → vert avec motif de zellige et liseré or ; emblème **original** (deux lionceaux cartoon sous l'étoile verte, `src/components/Emblem.vue`) ; pied de page « © 2026 DimAtlas Digital Solutions · dimatlas.com / Auteur : NACIME & LILA », sans lien cliquable ; barre du téléphone en rouge (`theme-color`). Bandeau « Installer Little Heroes » à l'accueil (bouton « Installer » quand Chrome le propose, sinon « Comment faire ? » ; « Plus tard » est retenu) et fiche complète dans l'espace parent : marche à suivre iPhone/iPad (Safari) et Android (Chrome), avec l'icône telle qu'elle apparaît sur l'écran d'accueil (`src/components/InstallHelp.vue`, `src/install.js`). *(Vérifié : 2 tests Playwright ajoutés, test Docker (écrans 320 → 1024 px, boutons ≥ 48 px) réussi. Le blason royal officiel n'est volontairement pas reproduit : emblème d'État protégé, et sa devise est un verset du Coran.)*
- [ ] 👤 Vérifier sur un vrai iPhone et un vrai Android que la marche à suivre correspond aux menus affichés (ils changent selon les versions).
- [ ] 🟡 Publication alternative sur Netlify ou GitHub Pages (`base: './'` déjà réglé ; procédure dans le README). Sans nom de domaine propre, c'est le plus rapide.
- [ ] 🟢 Mettre en place Prettier + ESLint (config simple, sans tout reformater d'un coup).

- [x] 🔴 **Version Dockerisée, responsive et PWA, testée.** `Dockerfile` (construction Node, puis nginx sans privilèges), `nginx.conf` + `nginx-securite.conf` (cache, en-têtes de sécurité, aucun appel extérieur), `docker-compose.yml`, `scripts/test-docker.mjs`. *(Fait. Vérifié : image « healthy » ; les 9 parcours joués **dans le conteneur** ; service worker du conteneur et relance hors réseau ; écrans 320, 360, 768 et 1024 px sans débordement ni bouton < 48 px. Corrections venues de la revue et de ces tests : nom d'étape affiché sur téléphone, score sur une ligne, bouton « Espace parent » agrandi, défilement latéral supprimé, file de voix jamais mélangée entre deux questions.)*
- [x] 🟡 **Réglages** dans le menu principal (demande du propriétaire, 14 déc. 2026, branche `reglages`) : « À propos » avec la version et la date du build ; « Partager le jeu » avec un QR code fabriqué sur l'appareil (paquet `qrcode`, aucun appel extérieur), visible seulement avec un code PIN admin. Le lien contient un code d'invitation qui change tous les 3 jours, **sans blocage** (choix du propriétaire : un ancien QR marche toujours). *(Tests : `tests/share.test.js`, `e2e/reglages.spec.js`. Penser à augmenter `version` dans `package.json` à chaque mise en ligne, c'est elle qu'affiche « À propos ».)*

## B. Arabe plus fin (v0.5)

- [x] 🔴 **Niveau « voyelles courtes »** avant « Je lis des mots » : fatha, kasra, damma, soukoun, avec une consonne et des exemples audio (ba, bi, bou…). Cartes « J'apprends », quiz « quelle syllabe entends-tu ? », association syllabe ↔ son. Ajouter les données dans `content.json`. *(Fait, branche `voyelles-courtes` : niveau 6 « Les petites voyelles » (ami : Lili l'escargot 🐌). Données `shortVowels` : 4 voyelles, 6 consonnes (ب ت م ن د ل → 18 syllabes), 6 petits mots fermés par un soukoun (أَبْ أُمْ مِنْ لَمْ عَنْ إِنْ). 5 cartes « J'apprends » ; quiz : écouter ou lire une syllabe, les 3 choix étant toujours la même consonne avec fatha, kasra, damma ; association syllabe ↔ son ; portes : « quel petit signe ? » (la 3e est toujours le soukoun) ; ami : 2 écoutes + 2 petits mots (« ab », pas « aba » ni « abou »). **Sauvegarde** : les étoiles étant rangées par place, celles de « Je lis des mots » sont décalées une fois (`migrate`, champ `layout: 2` dans `store.js`) et un niveau déjà réussi reste ouvert. 👤 À vérifier par le propriétaire : la translittération à la française (« bou », « oum ») et **la voix arabe sur une syllabe seule** (`بَ`) : certaines voix lisent le nom de la lettre au lieu du son ; je ne peux pas l'écouter.)*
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

- [x] 🟡 « Les mots du cœur » (Islam, niveau 1) : pas d'étape « J'apprends » et le quiz commençait par « Combien y a-t-il de piliers ? ». *(Corrigé : le niveau 1 ne garde que les 5 questions des beaux mots. Les questions sur les piliers, les 5 prières, le Ramadan, le Coran et le partage sont au niveau 2 « Les 5 piliers » (15 questions). Une première version les avait supprimées au lieu de les déplacer : remises mot pour mot depuis la version de départ.)*
- [ ] 🟢 Carte d'anglais : deux palmiers ont une teinte bleu foncé (ligne 3, colonnes 4 et 6 de la carte) au lieu du marron. Voulu ? À regarder dans `MazeGame.vue` et `maps`.
- [x] 🟢 Liste des niveaux : « ⭐⭐⭐ » s'affiche avant tout jeu : ce sont bien des étoiles grisées (classe `.dim`), vérifié sur capture tablette.
- [x] 🟢 Test automatique (tâche A2) : le joueur automatique interdit la case `G` tant que les 3 portes ne sont pas ouvertes (`prochainPas` dans `e2e/jeu.js`) et le test des cartes vérifie que les portes restent accessibles sans passer par le trésor.
### Essai sur téléphone ou tablette Samsung (Android), site en ligne

- [x] 🔴 Son et voix : **marchent bien** (retour du propriétaire, 10 déc. 2026).
- [ ] 👤 Espace parent : le message sur la voix arabe (« Voix arabe disponible » ou « Pas de voix arabe ») est-il juste sur cet appareil ? Les chemins des menus donnés au parent correspondent-ils (Android, iPhone/iPad) ?
- [ ] 👤 Niveau 6 « Les petites voyelles » : sur une syllabe seule (بَ), la voix dit-elle « ba » ou le nom de la lettre « bâ’ » ? Si elle dit le nom, il faudra d'autres exemples à l'oral (syllabe répétée, petit mot) ou des enregistrements mp3.
- [ ] 👤 Niveau 6 : translittération à la française (« bou », « oum », « ʿan ») et choix des 6 lettres (ب ت م ن د ل) et des 6 petits mots (أَبْ أُمْ مِنْ لَمْ عَنْ إِنْ) à valider.
- [ ] 👤 Une tablette qui avait déjà des étoiles dans « Je lis des mots » : les retrouve-t-elle au bon niveau après la mise à jour (deuxième lancement) ?

### Essai sur ordinateur, suite

- [x] 🟢 Le navigateur de test s'est fermé deux fois pendant les essais (`Target closed`) : non reproduit depuis (plusieurs dizaines de parcours Playwright et Docker réussis).
- [ ] 👤 Contenu religieux nouveau à relire par un adulte : définitions des mots du cœur (Al-hamdu lillah, In shâ’ Allah, Bismillah, As-salâmu ʿalaykum), les 5 piliers, les noms des 5 prières, et la phrase « La première sourate du Coran s'appelle Al-Fâtiha ». Le reste du monde Islam n'a pas été relu.

Non vérifié (à faire avec la tâche « Essai sur une vraie tablette ») : son des effets, voix française / arabe / anglaise, taille des boutons au doigt, portrait et paysage.

### Revue du code et version Docker (v0.4)

Défauts trouvés à la revue et corrigés :

- **Voix** : la consigne de la question précédente pouvait être lue *après* la révélation de la bonne réponse (la file de voix n'était pas vidée). Chaque nouvelle demande remplace maintenant la précédente.
- **Voix absente au premier lancement** : sur Chrome, les voix peuvent arriver après le chargement de la page ; le jeu attend désormais un court instant (`voiceschanged`) sans se bloquer.
- **Contenu du niveau 1 (islam)** : des questions sur les piliers y apparaissaient au lieu des beaux mots (voir retours).
- **Quiz des lettres** : deux questions « Écoute bien ! » pouvaient tomber dans le même quiz avec peu de lettres ; le quiz des lettres ne montre plus que « Quelle est cette lettre ? ».
- **Anglais** : les cartes d'une même épreuve pouvaient demander deux fois le même mot.
- **Sourates** : « Quel verset vient juste après ? » pouvait revenir avec le même verset ; les questions sont construites en écartant les doublons.
- **Responsive** : nom de l'étape invisible sur téléphone, score repoussé seul à la ligne sur 320 px, défilement latéral en tablette (champ de l'espace parent), bouton « Espace parent » de 39 px (loi des 48 px). Les quatre sont corrigés et couverts par des tests.
- **Docker** : démarrage sans privilèges impossible tant que la configuration, les caches nginx et `/run` n'appartenaient pas à `nginx` ; en-têtes de sécurité perdus dans certaines pages (règle nginx des `add_header` répétés) ; corrigé et vérifié par requêtes.

Deuxième revue (déc. 2026), corrigé :

- **4 questions d'islam perdues** (combien de piliers, combien de prières, Ramadan, Coran) : remises au niveau 2, texte d'origine inchangé.
- **Répétitions en islam** : le quiz, les portes et l'ami reposaient les mêmes questions, dans le même ordre (tirage « en boucle »). Désormais chaque épreuve a ses propres questions ; si le thème en manque (niveau 1 : 5 questions), l'épreuve en manque refait un tirage au hasard (révision). Les tests vérifient aussi les répétitions d'une épreuve à l'autre.
- **Sourates** : questions mélangées (le titre et le nombre de versets n'arrivent plus toujours en dernier) ; code de « dédoublonnage » inutile retiré, chaque question ayant déjà son propre verset.
- **Anglais** : le quiz posait les mots dans un ordre fixe (trié par emoji) ; retiré.
- **Voix** : une consigne qui attendait le chargement des voix (Android) pouvait être lue après la réponse de l'enfant ; elle est abandonnée si une autre voix a été demandée entre-temps.
- **Vieux iPad** (Safari < 16) : `overflow: hidden` avant `overflow: clip`, sinon la page défilait sur le côté. Marges des écrans à encoche (`safe-area-inset`).
- **Récitations mp3** : elles ne sont plus toutes téléchargées à la première visite ; chacune est gardée pour le hors-ligne après sa première écoute (cache `mp3-recitations`).
- **Déploiement** : port du conteneur réglable (`HEROES_PORT` dans `.env`) si 8080 est déjà pris sur le VPS ; domaine `heroes.dimatlas.com` dans `deploy/nginx-vps.conf` et `docs/DEPLOIEMENT.md`.

Découvert à la mise en ligne : `playwright.config.js` ignorait `PLAYWRIGHT_TEST_BASE_URL`, si bien que l'étape « parcours dans le conteneur » de `npm run test:docker` jouait en réalité sur `dist/` en local. Corrigé (les parcours vont maintenant au conteneur ou au site donné) ; `e2e/fixtures.js` accepte le site testé comme « chez soi », tout autre site reste interdit.

Ajouté : vérification d'une image Docker de bout en bout en une commande, tests PWA (manifeste, icônes, hors-ligne), captures d'écran dans `docs/`.

À vérifier par un humain, sur tablette : que la page s'installe bien depuis le navigateur du modèle
et que le son fonctionne après l'installation (le hors-ligne et les écrans sont testés, pas les haut-parleurs).
