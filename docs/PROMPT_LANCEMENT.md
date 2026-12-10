# Prompt de lancement pour Claude Code

Ouvrez un terminal dans le dossier du projet, tapez `claude`, puis collez le prompt ci-dessous (celui qui convient).

---

## Prompt 1 — Premier lancement (à coller tel quel)

```
Tu reprends le projet « Little Heroes Academy », un jeu éducatif pour mes petits-enfants
de 6 à 10 ans (arabe, anglais, islam), en Vue 3 + Vite + Bootstrap.

Avant de toucher au code :
1. Lis CLAUDE.md, CAHIER_DES_CHARGES.md, ROADMAP.md, TODO.md et README.md.
2. Lance `npm install` puis `npm run build` et dis-moi si tout passe.
3. Résume-moi en 10 lignes maximum : où en est le jeu, ce qui manque, et la première tâche
   que tu proposes (la première case non cochée de TODO.md).
Attends mon accord avant de commencer.

Ensuite, pour chaque tâche :
- travaille sur UNE seule tâche de TODO.md, dans l'ordre ;
- respecte les règles absolues de CLAUDE.md (ton positif, aucune donnée, aucun appel externe,
  aucune image de prophète, texte du Coran jamais retapé) ;
- teste en jouant : le niveau modifié doit se terminer de bout en bout, et `npm run build` doit passer ;
- coche la tâche dans TODO.md et ajoute ce que tu as découvert ;
- fais un commit Git en français (« Ajoute… », « Corrige… ») ;
- finis par un résumé de 5 lignes maximum, avec ce que je dois vérifier moi-même
  (surtout le son sur la tablette et tout contenu religieux nouveau).

Explique chaque choix simplement, comme à un débutant motivé. Pas de code inutile.
Si une décision touche la pédagogie, la religion ou le budget, pose-moi la question.
```

## Prompt 2 — Chaque session suivante

```
Reprends le projet. Lis CLAUDE.md et TODO.md, vérifie `git status` et `git log --oneline -5`,
puis fais la prochaine tâche non cochée de TODO.md en suivant la méthode de CLAUDE.md.
```

## Prompt 3 — Ajouter un niveau précis (modèle à adapter)

```
Ajoute le niveau « voyelles courtes » au monde 1 (arabe), juste avant « Je lis des mots · 1 ».
Suis le format des niveaux existants dans src/levels.js : une étape « J'apprends », puis quiz,
association, carte au trésor et ami à aider. Mets les données dans src/content.json.
Vérifie la carte, joue le niveau entier, lance le build, puis commit.
```

## Prompt 4 — Revue avant de montrer aux enfants

```
Fais une revue du jeu comme si tu étais un parent exigeant :
1. Parcours tout le contenu de src/content.json et signale toute erreur d'arabe, d'anglais
   ou de français, toute formulation anxiogène ou ambiguë.
2. Liste tout ce qui touche à la religion et que je dois relire moi-même.
3. Cherche les boutons trop petits, les textes trop longs, les « perdu » cachés.
4. Cherche tout appel réseau ou donnée personnelle (il ne doit y en avoir aucun).
Ne corrige rien sans me montrer la liste d'abord.
```
