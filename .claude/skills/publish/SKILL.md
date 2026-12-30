---
name: publish
description: Vérifie, relit, commite et met en ligne l'appli de quiz sur GitHub Pages
disable-model-invocation: true
---

Publie les changements en cours. Précision éventuelle de l'utilisateur : $ARGUMENTS

Taper `/publish` autorise le commit et le push de ces changements, une fois les étapes 1 à 5 réussies. En cas d'échec, arrête-toi et explique.

1. **État.** Vérifie que la branche est `main` et à jour avec `origin/main`. Résume les changements en quelques lignes. Si des fichiers sans rapport ou un secret sont présents, arrête-toi et demande.
2. **Contrôles.** Lance `npx tsc --noEmit`, `npx vitest run`, puis `npx vite build`. Ne modifie jamais un test pour le faire passer.
3. **Relecture.** Fais relire le diff par un sous-agent qui n'a pas écrit le code : bugs, règles de `CLAUDE.md`, et sécurité si `firebase/`, `src/core/online/` ou `src/ui/online/` ont changé. Corrige les vrais problèmes, puis reprends à l'étape 2.
4. **Essai.** Ouvre les écrans modifiés dans le navigateur, en 375 px et en largeur de bureau, en clair et en sombre.
5. **Règles Firebase.** Si `firebase/firestore.rules` a changé, elles doivent être publiées **avant** le site :
   - demande à l'utilisateur de coller le fichier dans la console Firebase (Firestore Database → Règles → Publier) ;
   - attends sa confirmation. Ne la suppose jamais.
6. **Commit.** Mets `PLAN.md` à jour sans cocher ce que seul l'utilisateur peut vérifier. Commite avec un message en français, au style des précédents.
7. **Push.** Pousse sur `main`, ce qui déclenche la publication.
8. **Vérification en ligne.** Suis l'exécution du commit poussé :
   `https://api.github.com/repos/ClemDaKing/AppliCultureGenerale/actions/runs?head_sha=<sha complet>`
   Une fois `conclusion` à `success`, vérifie que https://clemdaking.github.io/AppliCultureGenerale/ montre le changement. Le service worker peut encore servir l'ancienne version : recharge avant de conclure.
9. **Bilan.** Termine par ce qui est en ligne, ce qui n'a pas pu être vérifié, et la courte liste des essais à faire sur téléphone.
