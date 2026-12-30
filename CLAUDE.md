# CLAUDE.md : règles du projet

## Le projet
Application de quiz éducatifs (« table d'écolier ») née d'un prototype mono-fichier « Géographie de France » (Départements, Fleuves et rivières).
On la migre vers une application modulaire capable d'accueillir plusieurs **typologies** de thèmes :

| typology              | Exemples                         |
|-----------------------|----------------------------------|
| `geo-map`             | Départements, Fleuves et rivières |
| `visual-ident`        | Drapeaux, logos, visuels          |
| `structured-matrix`   | Tableau périodique                |
| `chronology-timeline` | Présidents, chronologies          |
| `attribute-quiz`      | Fiches de culture générale        |

L'avancement se suit dans `PLAN.md`.

## Stack
- **Vite + React + TypeScript** (`strict: true`), tests **Vitest**.
- Aucune autre dépendance d'exécution sans accord explicite de l'utilisateur.
- Polices : Atkinson Hyperlegible (texte) et Bricolage Grotesque (titres), via Google Fonts comme dans le prototype.

## Arborescence
```
legacy/index.html   prototype d'origine : RÉFÉRENCE DE NON-RÉGRESSION, ne jamais le modifier
src/data/           données brutes (JSON, tracés SVG), aucune logique
src/core/           moteur de quiz + types, TypeScript pur
src/styles/         CSS : tokens et feuilles par vue
src/ui/             composants React, un renderer par typologie
```

## Règle 1 : moins de 200 lignes par fichier
- Tout fichier de code (`.ts`, `.tsx`, `.css`) doit faire **moins de 200 lignes**.
- Au-delà, découper par responsabilité (un composant, un hook ou un module par fichier).
- Seule exception : les fichiers de données de `src/data/`, qui peuvent être volumineux (tracés SVG).
- Vérification rapide : `wc -l src/**/*.{ts,tsx,css}`.

## Règle 2 : séparation stricte entre `core/` et `ui/`
`src/core/` doit pouvoir être réutilisé tel quel dans une app React Native :
- **Interdit dans `core/`** : `react`, `document`, `window`, `localStorage`, `HTMLElement`, `matchMedia`, CSS, et tout import depuis `ui/` ou `styles/`.
- Les dépendances externes passent par des **adaptateurs injectés** : `StorageAdapter` pour les records, `Rng` pour le hasard (ce qui rend les tests déterministes).
- `core/` ne produit **jamais de HTML**. Il renvoie des données (texte, identifiants, descripteurs). Le rendu, y compris celui d'une plaque d'immatriculation, appartient à `ui/`.
- **Interdit dans `ui/`** : les règles métier. Pas de calcul de score, de tolérance de saisie ni de tirage de QCM. `ui/` appelle `core/`.
- Sens des imports : `ui → core → data`. Jamais l'inverse.

## Règle 3 : typologies polymorphes
- `Theme` est une **union discriminée** sur le champ `typology`.
- Tout `switch` sur `typology`, sur un type de question ou sur un mode doit se terminer par `default: return assertNever(x)`, pour que l'ajout d'un cas soit signalé à la compilation.
- Les thèmes sont déclarés une seule fois dans le **`ThemeRegistry`** (`src/core/registry.ts`). L'UI construit onglets, modes et révision **à partir du registre**, sans liste écrite en dur.
- Pour ajouter une typologie :
  1. ajouter la variante à l'union (`src/core/types.ts`) ;
  2. corriger les erreurs `assertNever` signalées par `tsc` ;
  3. écrire les données (`src/data/`) et la définition du thème (`src/core/themes/`) ;
  4. écrire le renderer (`src/ui/renderers/`) ;
  5. enregistrer le thème et écrire les tests.

## Règle 4 : design préservé à 100 %
- Les tokens CSS (`:root`, mode sombre `prefers-color-scheme` et `[data-theme]`) sont recopiés **à l'identique** dans `src/styles/tokens.css`.
- Aucune nouvelle couleur en dur. Si un nouveau token est nécessaire, il est ajouté à `tokens.css` en version claire **et** sombre.
- Les classes du prototype sont conservées (`.plate`, `.mode`, `.choice`, `.feedback`, `.fiche`, `svg.map`, `.riv`…) pour faciliter la comparaison avec `legacy/`.
- À conserver aussi : les points de rupture 820 px et 480 px, `prefers-reduced-motion`, le focus visible et les raccourcis clavier 1 à 4.

## Règle 5 : zéro régression sur l'existant
Ces comportements du prototype sont **voulus**. Ne pas les « corriger » sans accord :
- `canon` supprime les accents, la casse, l'article initial (le/la/les/l'), la ponctuation et les zéros de tête.
- `judge` : une réponse « presque juste » (Levenshtein ≤ 1, longueur ≥ 5) **compte comme juste**, avec un avertissement d'orthographe. `exact` (numéros) désactive cette tolérance.
- QCM : la bonne réponse plus jusqu'à 3 distracteurs uniques, le tout mélangé. S'il y a moins de 3 distracteurs, le QCM a moins de 4 choix.
- Le type « carte » exclut les départements d'outre-mer, qui ne figurent pas sur la carte.
- Records : clés localStorage `dep:best:<mode>` (`{score, n}`) et `dep:sec`. **Garder ces clés**, sinon les records existants des joueurs sont perdus. Un record n'est remplacé que si le pourcentage est meilleur, ou égal avec un `n` plus grand. Rejouer ses erreurs n'enregistre pas de record.

## Validation obligatoire de chaque étape
Avant de cocher une case de `PLAN.md` ou de proposer un commit :
```
npx tsc --noEmit     # zéro erreur
npx vitest run       # tous les tests au vert
```
- Toute fonction de `core/` est livrée avec ses tests unitaires Vitest (`*.test.ts` à côté du module).
- Les tests ne touchent ni au DOM ni au vrai hasard : ils utilisent un `Rng` à graine et un `StorageAdapter` en mémoire.
- Pour une étape UI, comparer aussi visuellement avec `legacy/index.html` (clair et sombre, largeurs bureau et 375 px).
- Si une validation échoue, le dire clairement et ne pas cocher la case.

## Conventions
- Interface, messages et commentaires **en français**, avec les accents corrects (é, è, à, ç, œ…).
- Identifiants de code en anglais (`buildQueue`, `judge`, `ThemeRegistry`). Les identifiants de données existants sont conservés (`num`, `nom`, `pref`).
- Pas de `any`. Préférer les types littéraux et `readonly` pour les données.
- Une étape du plan correspond à un commit, après validation par l'utilisateur. Ne pas pousser sans qu'il le demande.
- Git : sous Windows, `git` n'est pas dans le PATH de PowerShell. Utiliser Git Bash.

## Comptes et classements en ligne (Firebase)
- `firebase` est la seule dépendance d'exécution ajoutée à React, avec l'accord de l'utilisateur.
- Logique pure dans `src/core/online/`, accès à Firebase dans `src/ui/online/`.
- Les règles de `firebase/firestore.rules` contiennent une partie générée. Après tout ajout ou retrait de thème, de mode ou de format : `npm run rules`. Ne jamais modifier cette partie à la main.
- Les règles ne se publient pas avec le site : l'utilisateur les colle dans la console Firebase, avant le push.

## Publication
- Un push sur `main` met le site en ligne (GitHub Pages). Passer par `/publish`.
- Le hook `Stop` lance `tsc` et `vitest` en fin de tour si le code a changé.
