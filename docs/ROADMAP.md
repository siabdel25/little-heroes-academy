# Roadmap — Little Heroes Academy

Les étapes sont dans l'ordre conseillé. Le détail des tâches est dans `TODO.md`.

## État actuel — version 0.3 (faite)

- 3 mondes jouables : arabe (10 niveaux), anglais (5), islam (5).
- Épreuves : quiz, association, carte au trésor, ami à aider, étape « J'apprends », reconstruction de mots arabes.
- Points, étoiles, autocollants, sauvegarde locale, espace parent.
- 5 sourates avec texte arabe de référence, translittération et sens.
- Polices embarquées, aucun appel extérieur.

## v0.4 — Solidité et qualité (priorité)

Objectif : un jeu fiable qu'on peut confier à un enfant sans surveillance.

- Tests automatiques : génération de tous les niveaux et parcours complet de chaque monde.
- Corrections après essai sur une vraie tablette (son, taille des boutons, arabe, portrait).
- Mode hors-ligne (PWA) et « ajouter à l'écran d'accueil ».
- Nettoyage : retirer le code propre à la démo hébergée.
- Mise en ligne gratuite (Netlify ou GitHub Pages).

## v0.5 — Apprendre l'arabe plus finement

- Niveau « voyelles courtes » (fatha, kasra, damma, soukoun) avant la lecture de mots.
- Formes des lettres (début, milieu, fin de mot).
- Passer de 28 à 60 mots à lire.
- Écriture : tracer une lettre au doigt.

## v0.6 — Plus de contenu

- Anglais : 100 mots, 20 phrases, 2 ou 3 comptines.
- Islam : 10 valeurs, 5 histoires de prophètes (sans image, texte et illustrations symboliques), 5 sourates de plus (10 au total).
- Récitations mp3 des 10 sourates (voir `public/audio/LISEZ-MOI.txt`).

## v0.7 — Envie de revenir

- Badges et cartes de personnages à collectionner.
- Défi du jour (3 questions, 2 minutes) et série de jours.
- Musique d'ambiance douce et désactivable.
- Plus de mascottes et d'animations (récompenses, danse de victoire).

## v0.8 — Voix de l'enfant

- Mini-jeu de prononciation : l'enfant dit un mot, le jeu le reconnaît et le félicite s'il est proche.
- Choix technique à trancher : reconnaissance vocale du navigateur (simple, dépend de l'appareil) ou modèle léger local de type Whisper (hors-ligne, plus lourd). Voir `TODO.md`.
- Repli sans micro : le jeu reste jouable au clic.

## v1.0 — Version complète

- 3 mondes avec 5 niveaux chacun au minimum, tout le contenu du cahier des charges, relu par un adulte.
- Documentation à jour, déploiement stable.

## Après la v1.0 (idées, pas des engagements)

- **3D** : une course ou une carte en 3D. Chaîne Blender → `.glb` → Three.js. Décision à prendre seulement si la version 2D est terminée et si l'effort en vaut la peine.
- Profils de plusieurs enfants sur le même appareil.
- Synchronisation entre appareils (demanderait un petit serveur : à éviter tant que possible).
- Version anglaise de l'interface.
