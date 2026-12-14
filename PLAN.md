# PLAN.md : migration multi-typologies

À la fin de chaque phase : `npx tsc --noEmit` et `npx vitest run` au vert, puis validation par l'utilisateur, puis commit (voir `CLAUDE.md`).

## Phase 1 : audit et cadrage
- [x] Lecture complète de `index.html` (CSS, HTML, données, script)
- [x] Inventaire des fonctionnalités et des couplages départements / rivières
- [x] Choix de l'UI : **React + TypeScript + Vite**
- [x] Rédaction de `CLAUDE.md` et de `PLAN.md`
- [x] Validation par l'utilisateur

## Phase 2 : initialisation et extraction des données
### Dépôt
- [x] Configurer l'identité git (user.name / user.email) et faire le premier commit de `index.html`
- [x] Copier `index.html` vers `legacy/index.html` (copie intacte) et commiter
### Outillage
- [x] Initialiser Vite (template `react-ts`) à la racine, sans écraser `legacy/`
- [x] `tsconfig` : `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`
- [x] Installer et configurer Vitest (environnement `node` pour `core/`) ; scripts `test` et `typecheck`
- [x] Ajouter `.gitignore` (`node_modules`, `dist`)
- [x] Vérifier que `npm run dev` affiche une page vide sans erreur
### Extraction des données (`src/data/`)
- [x] `geo/france-deps.json` : `{ w: 1000, h: 963, paths: { num: d } }` (ligne `MAP`)
- [x] `geo/rivers.json` : `{ key: d }` (ligne `RIVMAP`)
- [x] `themes/departements.json` : 101 entrées `{ num, nom, pref, alt[] }`
- [x] `themes/rivieres.json` : 49 entrées `{ key, nom, art, dest, note }`, plus les mers et les 5 grands fleuves
- [x] Test d’intégrité : 96 tracés, 49 tracés de rivières, 101 départements, 49 cours d'eau ; chaque rivière a un tracé et une destination valide ; chaque département métropolitain a un tracé (`src/data/integrity.test.ts`)
- [x] `tsc` + `vitest` au vert → validation → commit

## Phase 3 : cœur polymorphe et migration à l'identique
### `src/core/` (TS pur, un fichier de test par module)
- [x] `types.ts` : `Item`, `QuestionKind`, `Mode`, `Theme` (union discriminée sur `typology`), `GameOptions`
- [x] `assertNever.ts`
- [x] `random.ts` : `Rng` injectable + `shuffle` (Fisher-Yates) ; tests avec graine
- [x] `normalize.ts` : `canon`, `lev`, `judge` ; tests sur les cas du prototype (accents, articles, `09` → `9`, `2A`, Le Puy, Évry, Cergy, « atlantique », `exact`)
- [x] `registry.ts` : `ThemeRegistry` (`register`, `get`, `list`, refus des doublons) ; tests
- [x] `queue.ts` : `buildQueue` (filtres outre-mer et grands fleuves, `ok`, troncature, tirage du type) + `makeChoices` (QCM) ; tests
- [x] `question.ts` : description d'une question (QCM tiré, saisie, clic) et évaluation des réponses (`evaluateChoice`, `evaluateTyped`, `evaluateClick`) ; tests
- [x] `session.ts` : réducteur pur (`start`, `answer`, `next`, score, série, erreurs, rejouer les erreurs, message de fin par palier) ; tests
- [x] `records.ts` : `StorageAdapter`, clés `dep:best:<mode>` et `dep:sec` conservées, règle de remplacement du record ; tests
- [x] `themes/departements.ts` : 6 modes, types `map`, `num2nom`, `nom2num`, `nom2pref`, `pref2nom`
- [x] `themes/rivieres.ts` : 4 modes, types `rmap`, `rname`, `rdest` ; `rname.pool` lit les options passées en paramètre (plus de variable globale)
- [x] Vérifier que `core/` n'importe ni `react` ni le DOM (test `boundaries.test.ts`)
### `src/styles/` (copie exacte)
- [x] `tokens.css`, `base.css`, `home.css`, `map.css`, `quiz.css`, `end.css`, `review.css` : chacun < 200 lignes, contenu identique au prototype (garde-fou `styles.test.ts` : mêmes règles, aucune couleur ajoutée)
- [x] `index.css` importe les feuilles dans l'ordre de la cascade ; polices Google Fonts et `viewport-fit=cover` dans `index.html`
### `src/ui/` (React)
- [x] `App.tsx` : navigation entre Accueil, Quiz, Fin et Révision ; onglets générés depuis le registre ; le thème d'une partie vient de `session.themeId`
- [x] `home/Home.tsx` + `home/ModeCard.tsx` + `home/Settings.tsx` : options affichées selon le thème (outre-mer, grands fleuves)
- [x] `hooks/useViewBox.ts` + `hooks/useMapGestures.ts` : zoom molette, pan, pincement, seuil de 6 px, animation de 350 ms, `prefers-reduced-motion`, limites (calculs purs dans `core/viewBox.ts`, testés)
- [x] `renderers/geo/` (`GeoMap`, `GeoPaths`, `GeoQuizMap`, `GeoReviewMap`, `GeoExtras`) : départements et rivières, états `ok` / `bad` / `hint` / `sel` / `lit` / `dimmed`, survol, boutons France / Paris
- [x] `quiz/Quiz.tsx` + `Choices.tsx` (raccourcis 1 à 4) + `TypedAnswer.tsx` + `Feedback.tsx` + `Fiche.tsx` / `Plate.tsx`
- [x] `End.tsx` : score, message, « Rejouer mes erreurs », liste des erreurs
- [x] `Review.tsx` : tableau filtrable (`core/review.ts`), synchronisation entre carte et tableau, fiche, mention outre-mer
- [x] `renderers/index.tsx` : `switch` sur `typology` + `assertNever`
### Recette de non-régression (côte à côte avec `legacy/index.html`)
Méthode : les deux versions dans des iframes de même origine, `Math.random` fixé, comparaison de la position, de la taille, du texte et des couleurs calculées de chaque élément visible.
- [x] Les 10 modes jouables en QCM et en saisie (écran de question et de réponse identiques, clair et sombre, 375 et 1100 px)
- [x] Options : 10 / 20 / tous, outre-mer, 5 grands fleuves
- [x] Tolérance de saisie identique (« presque juste » compté comme juste)
- [x] Carte : clic, survol, zoom molette / boutons, pan et zoom automatique vérifiés (mêmes `viewBox` que le prototype) ; pincement, glisser et toucher vérifiés sur téléphone (site GitHub Pages)
- [x] Fin de partie, rejouer les erreurs, records conservés (un record créé par la nouvelle version est relu par `legacy/`, et inversement)
- [x] Mode sombre, 375 px, clavier vérifiés ; 820 px exact identique au prototype (1 colonne à 820, 2 à 821 : accueil, partie, révision) ; `prefers-reduced-motion` vérifié sous Windows (pas de clignotement, zoom instantané)
- [x] `tsc` + `vitest` au vert → validation → commit

## Phase 4 : nouvelles typologies
Pour chaque thème : données JSON, définition dans `core/themes/`, enregistrement dans le registre, renderer, tests, puis recette visuelle (clair et sombre, mobile).
- [x] Rendre génériques les textes encore propres à la géographie : titre de l'accueil propre à chaque thème (`Theme.title`, repris dans l'onglet du navigateur), compteurs « 101 » / « 49 » calculés
- [x] **Drapeaux** (`visual-ident`) : drapeau → pays, pays → drapeau (QCM d'images, distracteurs du même continent), filtre par continent ; 195 pays (ONU + Vatican + Palestine) dans `pays.json` ; SVG de flag-icons 7.8.0 (MIT, dépendance de développement) copiés dans `public/flags/` par `scripts/copy_flags.py` ; renderer `renderers/visual/` (galerie de révision, mosaïque d'accueil) ; moteur générique sur `AnyTheme`
- [x] **Tableau périodique** (`structured-matrix`) : trouver la case, tableau muet, symbole ↔ nom, numéro atomique → élément, mélange ; réglage 20 / 36 / 118 éléments ; 118 éléments et 10 familles dans `elements.json` ; positions calculées par `core/periodic.ts` ; renderer `renderers/matrix/` (grille 18 colonnes défilante sur mobile, légende des familles, mini-tableau d'accueil) ; teintes des familles par `color-mix` des jetons existants
- [x] **Présidents / chronologie** (`chronology-timeline`) : 8 présidents de la Ve République (`presidents.json`, intérims non comptés) ; placer sur la frise, frise muette, année → président (année tirée dans le mandat), président → année, successeur, mélange ; dates sans horloge (`core/chrono.ts`, mandat en cours borné à 10 ans) ; renderer `renderers/timeline/` (frise proportionnelle, muette tant qu'on n'a pas répondu) ; interfaces de typologie déplacées dans `core/typologies.ts`
- [x] **Culture générale** (`attribute-quiz`) : pays → capitale, capitale → pays (sauf capitales homonymes du pays), pays → monnaie, pays → continent, mélange ; filtre par continent ; monnaies ajoutées à `pays.json` (euro : 26 pays, Bulgarie comprise) ; renderer `renderers/attribute/` (fiches à retourner en révision, fiche d'exemple sur l'accueil) ; onglets défilants à partir de 5 (`tabs.css`)
- [x] Mode Révision générique pour chaque typologie : écran unique (`Review.tsx`) entièrement piloté par `ReviewSpec` (colonnes, recherche, invitation `hint`, remarque `note` qui remplace le cas outre-mer écrit en dur) ; visuel par typologie via `ReviewVisual` ; test de contrat `themes/contract.test.ts` qui vérifie, pour chaque thème du registre, chaque question de chaque item, les modes et la révision
- [x] `tsc` + `vitest` au vert → validation → commit

## Phase 5 : nouvelles catégories
Une étape = un commit après validation. Les thèmes entrent d'abord dans les typologies existantes ; la carte cliquable est généralisée ensuite (États-Unis, os du corps).
- [x] **Frise générique + Chanceliers allemands** : fabrique `makeLeaderTheme` (`core/themes/leaders.ts`) qui produit questions, modes, révision et fiche à partir des mots du rôle (« président », « chancelier »…) ; `PresidentItem` devient `LeaderItem` (`mandats` optionnel), fiche `leader` ; Présidents réécrits sur la fabrique avec les mêmes identifiants de mode (records conservés) ; année → dirigeant jamais dans le futur (`updated`) ; 10 chanceliers de la RFA (`chanceliers.json`, intérim de Scheel non compté)
- [x] **Présidents américains** : 47 présidences (`presidents-us.json`), Cleveland et Trump comptés deux fois avec une `precision` (« 2e mandat ») dans les énoncés ; année de l'élection acceptée pour une entrée en fonction ordinaire ; frise à 8 px par an au minimum, défilante (`.friscroll`), recentrée sur la bonne réponse, la période allumée ou la sélection ; blocs très courts (W. H. Harrison, Garfield) élargis à 12 px et posés au-dessus
- [x] **Rois de France** : 35 rois d'Hugues Capet (987) à Louis-Philippe (1848), sans les empereurs ni Jean Ier le Posthume (`rois.json`) ; dynastie sur la fiche, en colonne de révision et dans la recherche ; noms saisis sans tolérance (`exactNames` : « Louis XV » ne vaut pas « Louis XIV »), chiffres arabes et surnoms acceptés (« Louis 14 », « Roi-Soleil », « Saint Louis »)
- [x] **Navigation par catégories** : `Theme.category` et `CATEGORIES` (Géographie, Histoire, Sciences, Culture) ; `registry.categories()` regroupe les thèmes ; accueil à deux niveaux (`home/Tabs.tsx`) : onglets des catégories, pastilles des thèmes (masquées s'il n'y en a qu'un) ; revenir sur une catégorie rouvre son dernier thème ; `dep:sec` mémorise toujours le thème ; une ligne d'onglets à 375 px (`categories.css`)
- [x] **Cinéma et Chanson** (`attribute-quiz`) : fabrique `makeWorkTheme` (`core/themes/works.ts`, `WorkItem` : titre, auteur, année) ; œuvre → réalisateur / interprète, œuvre → année (exacte), auteur → œuvre (toute œuvre du même auteur acceptée, aucune en distracteur) ; 108 films (`films.json`) et 108 chansons (`chansons.json`), texte seulement ; révision sans réponses visibles, œuvres classées par titre ; `AttributeQuizTheme` générique ; fiche d'exemple de l'accueil titrée
- [x] **Carte cliquable générique et États américains** : chaque thème `geo-map` déclare sa carte (`MapSpec` : repère, bouton « vue entière »), sa couche (`area` ou `line` avec ordre de tracé, grands fleuves, mini-carte), son raccourci de zoom (« Paris », « Nord-Est »), son crédit et son repère de mauvais clic (`pickedTag`) ; `loadGeo(mapId)` charge chaque carte à part ; départements et fleuves inchangés. Thème « États-Unis » : 50 États (`etats.json`), carte (Natural Earth, domaine public, projection d'Albers, Alaska et Hawaï en médaillon, `scripts/build_us_map.py`), nommer l'État allumé (zoom automatique sur les petits États), État ↔ capitale, abréviation → État ; boutons de zoom sous la carte pour les cartes larges sur mobile
- [x] **Fleuves américains** : 18 cours d'eau (`fleuves-us.json`) à l'embouchure nette (golfe du Mexique, golfe de Californie, océans, Mississippi, Ohio, Columbia, Colorado) ; tracés Natural Earth sur la carte des États-Unis (`us-rivers.json`, `build_us_map.py --rivers`) ; mêmes jeux que les fleuves de France
- [x] **Os du corps** (`geo-map` sur une « planche » au lieu d'une carte) : 25 os ou groupes d'os (`os.json`, gauche et droite réunis) ; dessin de LadyofHats (Wikimedia Commons, domaine public), découpé par ses groupes nommés (`scripts/build_skeleton.py` : contours orientés dans le même sens, coordonnées relatives, 189 Ko) ; cartilages en décor non cliquable ; trouver l'os, nommer l'os allumé, description → os ; habillage `look: 'planche'` (fond uni, contours `--muted`)

## Phase 6 : appli installable (PWA)
Sans nouvelle dépendance : manifeste, icônes et service worker écrits à la main.
- [x] **Installation et hors ligne** : `public/manifest.webmanifest` (nom « Table d'écolier », chemins relatifs pour le sous-dossier de GitHub Pages, couleurs = token `--bg`, vérifiées par `src/pwa/manifest.test.ts`) ; icônes PNG 192, 512, « maskable », Apple et favicon dessinées par `scripts/build_icons.py` aux couleurs des tokens ; service worker `src/pwa/sw.js` complété au build par un petit plugin de `vite.config.ts` (`src/pwa/precache.ts`, testé) : tous les fichiers du build en cache à l'installation (≈ 2,2 Mo, drapeaux compris), page réseau d'abord puis cache, polices Google gardées en cache, version = empreinte du contenu, nouvelle version active à la prochaine ouverture ; recherche en cache sans tenir compte de `Vary` ; enregistré seulement en production (`ui/registerServiceWorker.ts`) ; `index.html` : titre « Table d'écolier », `theme-color` clair et sombre
- [ ] Vérifier l'installation sur un vrai téléphone (Android et iPhone) une fois publié

