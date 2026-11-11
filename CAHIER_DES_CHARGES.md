# Cahier des charges — Little Heroes Academy

## 1. Objectif

Un jeu web éducatif, ludique et bienveillant pour des enfants de 6 à 10 ans, qui apprend :

- la **langue arabe** : alphabet, sons, lecture de mots entiers ;
- la **langue anglaise** : vocabulaire, phrases simples ;
- les **bases de l'islam** : mots du cœur, piliers, valeurs, sourates courtes, histoires des prophètes racontées avec pudeur.

Le jeu doit être **terminable**, motivant, et donner envie de revenir chaque jour (sessions de 10 à 15 minutes).

## 2. Public

- Enfants de 6 à 10 ans, bilingues ou en apprentissage (français, arabe, anglais).
- Ils ne lisent pas encore bien l'arabe : tout est accompagné d'audio et de translittération.
- Ils jouent sur tablette ou ordinateur, souvent seuls après 5 minutes d'explication.

## 3. Structure : Monde → Niveaux → Épreuves

Trois mondes thématiques, chacun guidé par une mascotte :

| Monde | Langue / thème | Guide |
|---|---|---|
| La Caverne des Lettres | arabe | Nour 🐱 (chatte curieuse) |
| L'Île des Mots | anglais | Leo 🦊 (renard espiègle) |
| Le Jardin des Prophètes | islam | Hakim 🦉 (hibou sage) |

Chaque niveau enchaîne, dans cet ordre :

1. **J'apprends** (si le niveau a des choses à retenir) : cartes à écouter et répéter.
2. **Quiz** : 5 questions à 3 gros boutons.
3. **Association** : relier 5 paires (lettre ↔ nom, mot ↔ image…).
4. **Carte au trésor** : jeu narratif. L'enfant se déplace sur une carte, résout 3 énigmes pour ouvrir 3 portes, suit la boussole magique (droite, gauche, haut, bas dans la langue apprise) et rejoint le trésor.
5. **Ami à aider** (« boss amical ») : un personnage rigolo à aider, jamais à combattre. 4 questions, ou 4 mots à reconstruire dans les niveaux de lecture.

## 4. Mécaniques

- **Points** : +10 du premier coup, +5 sinon, +5 toutes les 3 bonnes réponses d'affilée, +5 par étoile ramassée, +50 par niveau terminé.
- **Étoiles** : 1 à 3 par niveau selon la réussite du premier coup.
- **Collection** : un autocollant par niveau terminé ; plus tard : badges et cartes de personnages.
- **Progression** sauvegardée dans le navigateur (`localStorage`), sans compte.
- **Déblocage** : un niveau s'ouvre quand le précédent a au moins une étoile.
- **Feedback positif uniquement** : jamais de « perdu », toujours « Presque ! Essaie encore ! ». Pas de chronomètre.

## 5. Direction artistique

- Cartoon 2D coloré, couleurs vives (jaune, cyan, vert, orange, rose), contours épais, gros boutons arrondis.
- Mascottes **originales** dessinées en SVG. Inspiration d'ambiance : dessins animés d'action comique et jeux de plateforme, **sans copier aucun personnage protégé**.
- Personnages historiques et prophètes : **symboliques seulement**, aucun visage.
- Animations simples (rebond, secousse, pop), coupées si l'appareil demande moins de mouvement.

## 6. Audio et voix

- **Voix** : consignes, questions et mots lus à voix haute (Web Speech API du navigateur), en français, arabe et anglais. Bouton « réécouter » partout.
- **Récitation des versets** : fichiers mp3 `public/audio/SSSVVV.mp3` joués en priorité ; à défaut, voix de synthèse (désactivable par le parent).
- **Effets sonores** cartoon fabriqués par le navigateur (clic, réussite, pièce, porte, victoire).
- Musique d'ambiance douce et désactivable (à faire).
- Évolution prévue : reconnaissance vocale légère dans le navigateur pour que l'enfant prononce un mot et soit félicité s'il est proche.

## 7. Contenu pédagogique

État actuel et objectif final :

| Domaine | Actuel | Objectif |
|---|---|---|
| Lettres arabes | 28 lettres, 1 mot illustré chacune | + voyelles courtes, formes de lettres selon la place |
| Mots arabes lus | 28 mots (niveaux 6 à 9) | 60 mots du quotidien |
| Anglais : vocabulaire | 34 mots (animaux, couleurs, nombres, nourriture) | 100 mots illustrés |
| Anglais : phrases | 8 phrases | 20 phrases simples + chansons courtes |
| Islam : mots et piliers | 6 invocations, 5 piliers, questions sur les prières | + 10 valeurs (partage, respect, patience…) |
| Sourates | 5 (Al-Fâtiha, Al-Ikhlâs, Al-Kawthar, Al-Falaq, An-Nâs) | 10 sourates courtes avec récitation audio |
| Histoires de prophètes | aucune | 5 (Adam, Nuh, Ibrahim, Moussa, Muhammad ﷺ), adaptées aux enfants |

**Ton** : doux, respectueux, jamais anxiogène, adapté à l'âge.

## 8. Sécurité et éthique (obligatoire)

- Aucune publicité, aucun traqueur, aucun lien externe, aucun appel réseau pendant le jeu.
- Aucune donnée personnelle collectée.
- **Espace parent** protégé par une multiplication : couper la voix, la voix de synthèse sur les versets, les sons ; débloquer tous les niveaux ; remettre la progression à zéro.
- Le texte du Coran vient d'une source de référence (`quran-json`), jamais retapé. La translittération, le sens en français et les histoires sont **relus par un adulte** avant usage.

## 9. Stack technique

- **Vue 3** (Composition API, `<script setup>`) + **Vite** + **Bootstrap 5** + CSS personnalisé.
- Polices embarquées (`@fontsource`) : Baloo Bhaijaan 2, Amiri Quran.
- Sons : Web Audio ; voix : Web Speech API ; mp3 pour les récitations.
- Stockage : `localStorage`.
- Déploiement : site statique (Netlify, GitHub Pages) accessible depuis la tablette.
- **3D (option future)** : Blender ne tourne pas dans le navigateur. Chaîne réaliste : modèles faits dans **Blender** → export `.glb` → affichage avec **Three.js**. À n'engager qu'après la version 2D complète.

## 9 bis. Contraintes techniques

- Chargement initial inférieur à 3 secondes.
- Aucun bug bloquant : chaque niveau doit se terminer de bout en bout.
- Responsive : tablette (paysage et portrait), ordinateur, téléphone.
- Accessible : boutons ≥ 48 px, étiquettes `aria` sur les boutons-icônes, navigation clavier, `prefers-reduced-motion`.

## 10. Critères de réussite

- Un enfant de 7 ans joue seul après 5 minutes d'explication.
- Il revient de lui-même pour gagner une étoile.
- Il apprend au moins 10 mots par semaine.
- Aucun bug bloquant, chargement < 3 s.
- Fonctionne sur tablette et ordinateur.
