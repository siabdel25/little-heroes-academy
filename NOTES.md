# Notes — Little Heroes Academy

Journal daté : ce qui a été fait, ce qui est en ligne, ce qui attend une vérification humaine.
L'état complet du projet est dans `HANDOFF.md`, les tâches dans `docs/TODO.md`.

## 11 décembre 2026

### Espace parent : voix arabe détectée

- L'espace parent indique si l'appareil a une voix arabe : « Voix arabe disponible », ou
  « Pas de voix arabe sur cet appareil » avec où en ajouter une (Android, iPhone/iPad).
  L'enfant ne voit jamais ce message ; le texte et la translittération restent affichés.
- Code : `findVoice()` et `voiceReport()` dans `src/audio.js` (attend jusqu'à 1,5 s les voix
  qu'Android charge en retard ; accepte `ar-SA`, `ar_EG`, `AR`).
- Tests : `tests/voices.test.js`, `e2e/voix.spec.js` (appareil simulé avec ou sans voix arabe).

### Niveau 6 du monde Arabe : « Les petites voyelles »

- Placé avant « Je lis des mots ». Ami à aider : Lili l'escargot 🐌.
- Fatha (a), kasra (i), damma (ou), soukoun (on s'arrête) : 5 cartes « J'apprends », quiz
  (écouter ou lire une syllabe ; les 3 choix sont la même lettre avec les 3 voyelles),
  association syllabe ↔ son, portes « quel petit signe ? », ami : syllabes et petits mots fermés.
- Données : `shortVowels` dans `src/content.json` (6 lettres ب ت م ن د ل → 18 syllabes ;
  6 petits mots أَبْ أُمْ مِنْ لَمْ عَنْ إِنْ).
- Première capture : les signes étaient trop petits sur les cartes ; affichés depuis en grand.
- **Sauvegarde** : les étoiles sont rangées par place du niveau. À l'arrivée du nouveau niveau,
  celles de « Je lis des mots » sont décalées une fois (`migrate()`, `layout: 2` dans
  `src/store.js`) ; un niveau déjà réussi reste ouvert. Piège noté dans `CLAUDE.md`.

### Mise en ligne

- `main` envoyé sur GitHub, VPS mis à jour (`/opt/little-heroes`, conteneur `little-heroes`
  sain, commit `d88b140`).
- Vérifié contre https://heroes.dimatlas.com : 19 tests Playwright réussis, dont le niveau 6 joué
  de bout en bout et le message de voix. https://dimatlas.com répond toujours.
- Tests en local : 159 tests unitaires, 31 tests Playwright (les 20 niveaux) avec Chrome.
  Sans Chrome (`PW_CHANNEL=chrome`), `npm test` échoue sur cette machine : Chromium de Playwright
  n'y est pas installé.
- Accès SSH qui marche : `root@heroes.dimatlas.com` par clé (le compte `deploy` est refusé).

### À vérifier par un humain, sur la tablette

Une tablette déjà installée prend la nouvelle version au **deuxième lancement**.

1. Espace parent : le message sur la voix arabe est-il juste ? Les chemins des menus aussi ?
2. Niveau 6 : sur une syllabe seule (بَ), la voix dit-elle « ba » ou le nom de la lettre « bâ’ » ?
3. Niveau 6 : translittération (« bou », « oum », « ʿan »), choix des lettres et des petits mots.
4. Les étoiles déjà gagnées dans « Je lis des mots » sont-elles toujours au bon niveau ?

## 10 décembre 2026

- Dépôt GitHub public, mise en ligne sur le VPS, DNS `heroes` et https (Certbot).
- Habillage d'inspiration marocaine, aide à l'installation (iPhone/iPad, Android).
- 7 questions ajoutées aux « mots du cœur » (islam, niveau 1), validées par le propriétaire.
- Son et voix vérifiés sur Samsung (Android) par le propriétaire.
