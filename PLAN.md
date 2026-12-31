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


## Phase 7 : comptes et classements en ligne
Choix validés :
- **Service** : Firebase, forfait gratuit Spark, sans carte bancaire.
  - Pas de Cloud Functions : tous les contrôles passent par les **règles de sécurité Firestore**.
- **Connexion** : Google, ou e-mail et mot de passe.
- **Bibliothèque** : SDK officiel `firebase` (nouvelle dépendance, accord donné).
  - Modules `auth` et `firestore/lite`.
  - Chargés à la demande, pas au premier affichage.
- **Anti-triche** : contrôles côté serveur.
  - Le serveur refuse les modes inconnus, les scores impossibles, les parties trop rapides et les envois en rafale.
  - Les tricheurs restants sont supprimés à la main.
- **Classements** : un par mode et par format (10 questions, 20 questions, toutes), départagés par le temps.

Principes :
- **Le jeu sans compte ne change pas.**
  - Les records locaux (`dep:best:<mode>`, `dep:sec`) restent intacts.
  - Ils ne sont pas envoyés en ligne : seules comptent les parties jouées connecté.
- **Seul le pseudo est public**, jamais l'e-mail ni le nom Google.
- **`core/` reste pur** : il définit les formats, le classement, les règles de pseudo et des interfaces (`AuthService`, `ScoreService`). Firebase vit uniquement dans `ui/online/`.

Données Firestore :
- **`profiles/{uid}`** : pseudo, date d'inscription, liste des classements où le joueur figure (sert à la suppression du compte).
- **`pseudos/{pseudo normalisé}`** : `{uid}`. Garantit qu'un pseudo est unique, sans tenir compte des accents ni de la casse.
- **`starts/{uid}`** : partie en cours (`modeId`, `n`, `startedAt` = heure du serveur).
- **`boards/{modeId}~{n}/entries/{uid}`** : pseudo, score, `n`, durée en millisecondes, date.

Règles Firestore :
- Fichier `firebase/firestore.rules`, généré à partir du registre.
- Un test vérifie que le fichier est à jour.
- Ce que les règles contrôlent :
  - le couple (mode, nombre de questions) fait partie des formats classés ;
  - `0 ≤ score ≤ n` ;
  - une durée d'au moins 1 s par question, mesurée depuis `starts/{uid}` ;
  - une partie démarrée au plus toutes les 5 s ;
  - un départ n'est consommé qu'une fois ;
  - un résultat ne remplace l'entrée que s'il est meilleur ;
  - chacun n'écrit que ses propres documents.

### 7.1 Projet Firebase (fait par toi, je te guide pas à pas)
- [x] Créer le projet **sans Google Analytics**.
- [x] Créer Firestore en `europe-west9` (Paris). Ce choix est définitif.
- [x] Activer les fournisseurs Google et E-mail/Mot de passe.
- [x] Domaines autorisés : `clemdaking.github.io` et `localhost`.
- [x] Enregistrer une appli Web. Sa configuration est publique par nature : elle va dans le dépôt.
- [x] Restreindre la clé d'API à ces domaines (console Google Cloud). Connexion sur téléphone confirmée par l'utilisateur le 2026-12-30.

### 7.2 Socle `core/online` (sans interface)
- [x] **Formats classés** (`core/online/formats.ts`) : 10, 20 et toutes les questions, ces dernières avec les réglages par défaut du thème (`core/options.ts`, partagé avec l'accueil). 10 et 20 ne sont proposés que s'ils sont plus courts que la partie complète.
  - Les parties avec un autre réglage (filtre de continent, outre-mer…) et « Rejouer mes erreurs » ne sont pas classées. Chaque cas a son message.
  - QCM et saisie ont des classements séparés quand le mode se répond par texte. Les modes à clic ou à image n'en ont qu'un.
  - Au total, 325 classements.
- [x] Identifiant de classement : `<mode>~<format>` ou `<mode>~<format>~<qcm|type>`.
- [x] Réservoir d'un mode extrait de `buildQueue` (`modePool`), sans changer le tirage.
- [x] Ordre des classements (`leaderboard.ts`) : score, puis durée mesurée par le serveur, puis ancienneté.
  - Un résultat ne remplace le précédent que s'il est meilleur.
  - Les ex æquo ont le même rang.
  - Durée minimale de 1 s par question (abaissée de 1,5 s pour ne pas pénaliser les joueurs rapides au clavier), 5 s entre deux départs.
- [x] Validation du pseudo (`pseudo.ts`) : 3 à 20 caractères, lettres, chiffres, espace, `-` et `_`.
  - Unicité par la clé `canon` : « Jean-Édouard » vaut « jean edouard ».
  - Mots interdits, entiers ou à l'intérieur d'un mot selon leur longueur, sans toucher à « Conrad » ni à « Badminton ».
- [x] Interfaces `AuthService` et `ScoreService` (`services.ts`). Elles ne lèvent pas d'exception : elles renvoient `Outcome`. Chaque erreur a son message en français.
- [x] Tests Vitest. `tsc` et `vitest` au vert, puis commit.

### 7.3 Connexion et compte
- [x] Ajouter la dépendance `firebase` (13.5).
  - Firebase est chargé à la demande (`ui/online/firebase.ts`), dans des fichiers à part d'environ 90 Ko compressés.
  - Le code principal ne grossit que de 6 Ko.
  - Au démarrage, Firebase n'est chargé que si un compte était connecté sur l'appareil (repère `ecolier:compte`).
- [x] `ui/online/` : implémentation de `AuthService` (`firebaseAuth.ts`) et traduction des erreurs Firebase (`errors.ts`).
  - Profils et pseudos (`profiles.ts`) : réservation du pseudo dans une transaction, ancien pseudo libéré, pseudo recopié dans les résultats déjà publiés.
  - Pseudo gardé sur l'appareil pour l'afficher hors ligne.
- [x] Bouton « Se connecter » / pseudo en haut de l'accueil (`account/AccountBar.tsx`).
- [x] Écran de connexion (`account/SignIn.tsx`) : Google en fenêtre surgissante, e-mail et mot de passe (8 caractères au moins), création de compte, mot de passe oublié.
- [x] Choix du pseudo à la première connexion, vérifié pendant la saisie (`account/PseudoForm.tsx`).
- [x] Écran Compte (`account/AccountPage.tsx`) :
  - changer de pseudo ;
  - se déconnecter ;
  - supprimer le compte, en deux temps. La suppression exige une connexion de moins de 4 minutes, vérifiée **avant** d'effacer quoi que ce soit ; sinon, l'écran propose de se reconnecter.
- [x] Page « Confidentialité et mentions légales » (`account/Privacy.tsx`) :
  - données gardées ;
  - hébergement ;
  - durée de conservation ;
  - droits, CNIL ;
  - 15 ans minimum ;
  - contact par la page GitHub du projet.
- [x] Pas de bandeau cookies : aucun traceur.
- [x] Règles Firestore des profils et des pseudos (`firebase/firestore.rules`) :
  - chacun ne lit et n'écrit que son profil ;
  - pseudo unique, de même forme que `checkPseudo` ;
  - un pseudo n'est libéré que par son propriétaire.
- [x] Styles dans `account.css` (jetons seulement). Vérifié en clair et en sombre, à 1568 px et à 375 px (connexion, création de compte, confidentialité, accueil).
- [x] Essai réel par l'utilisateur, une fois les règles publiées dans la console :
  - création de compte ;
  - Google ;
  - pseudo ;
  - suppression.

### 7.4 Envoi des scores
- [x] Au lancement d'une partie classée par un joueur connecté avec un pseudo, écriture de `starts/{uid}` (heure du serveur) (`ui/online/useRankedGame.ts`).
- [x] À la fin, envoi du résultat (`ui/online/firebaseScores.ts`), sauf pour « Rejouer mes erreurs ». Un seul lot d'écritures :
  - le départ est consommé ;
  - le résultat n'est écrit que s'il bat l'ancien ;
  - le classement est ajouté au profil.
- [x] L'écran de fin (`RankedNote.tsx`) affiche :
  - le rang : « Nouveau meilleur résultat : 3e du classement « 20 questions · 4 choix » », ou le meilleur résultat qui reste ;
  - sinon, la raison de l'absence de classement : réglages, rejouer, hors ligne au départ, départ trop rapproché, partie trop rapide ;
  - pour un joueur non connecté, une invitation à se connecter.
- [x] Règles Firestore des départs et des résultats :
  - classement connu et bon nombre de questions ;
  - `0 ≤ score ≤ n` ;
  - au moins 1 s par question ;
  - durée déclarée au plus 5 s sous celle du serveur ;
  - départ consommé dans le même lot ;
  - résultat meilleur que l'ancien ;
  - pseudo recopié du profil ;
  - 5 s entre deux départs ;
  - résultats lisibles par tous.
- [x] Liste des 325 classements et des limites générée dans les règles par `npm run rules`. Un test échoue si les règles ne sont plus à jour avec le registre. La liste tient en une seule chaîne, pour rester loin de la limite d'expressions des règles.
- [x] Index `entries` (score décroissant, durée croissante), décrit dans `firebase/firestore.indexes.json`.
- [x] Écran de fin vérifié en clair et en sombre, sur écran étroit (invitation à se connecter).
- [x] Par l'utilisateur :
  - publier les règles et créer l'index dans la console ;
  - jouer des parties classées : premier résultat, résultat moins bon conservé, erreurs rejouées et réglage modifié non classés ;
  - essayer un refus : partie lancée deux fois en moins de 5 s.
  - Note : l'appli installée garde l'ancienne version tant qu'elle reste ouverte en arrière-plan. Il faut la fermer complètement pour recevoir une mise à jour.

### 7.5 Écran des classements
- [x] Accessible depuis chaque carte de mode (bouton « Classement ») et depuis l'écran de fin d'une partie classée (« Voir le classement »).
- [x] Deux sélecteurs, comme les réglages de l'accueil : nombre de questions (10 / 20 / toutes) et, si elle compte, façon de répondre. Le classement montré d'abord suit les réglages choisis à l'accueil.
- [x] Les 20 premiers, puis ma place si je n'y suis pas (comptage côté serveur). Les résultats identiques partagent leur rang.
- [x] Hors connexion : message « Classement indisponible hors ligne ».
- [x] Vérification visuelle en clair et en sombre, sur bureau et à 375 px. Ma ligne et ma place plus bas ont été vérifiées avec des lignes ajoutées à la main, faute de compte connecté.
- [x] Par l'utilisateur : ouvrir un classement connecté (ma ligne encadrée) et hors connexion.

### 7.6 Recette sur téléphone
- [ ] Android et iPhone, dans le navigateur et dans l'appli installée.
  - Confirmé par l'utilisateur sur son téléphone le 2026-12-30 : connexion, partie classée, carte au doigt, paysage. Reste l'iPhone, et l'appli installée à préciser.
  - Point de vigilance : la fenêtre Google dans l'appli installée sur iPhone. L'e-mail et le mot de passe restent le recours.
- [x] Le jeu hors ligne fonctionne toujours (confirmé par l'utilisateur sur téléphone le 2026-12-30). Les requêtes Firebase ne passent pas par le cache du service worker, qui ignore déjà les autres domaines.

## Phase 8 : interface allégée et page des classements
Demande de l'utilisateur : une interface moins dense (sur téléphone surtout), ne plus défiler pour passer à la question suivante, une page avec le podium de chaque mode.
Écart assumé avec la règle 4 : les feuilles du prototype restent intactes, les changements vont dans `src/styles/compact.css` (jetons uniquement).

### 8.1 Bouton « Suivant » toujours visible
- [x] Sur téléphone (≤ 820 px), barre fixée en bas de l'écran après une réponse : verdict court et bouton « Suivant ». Marge de sécurité de l'iPhone.
- [x] Sur bureau, la barre reste collée en bas du panneau de la question.
- [x] Vérification visuelle : question à choix (clair, 375 px), carte (sombre, 375 px), carte sur bureau.
- [x] Essai par l'utilisateur sur téléphone.

### 8.2 Écran de question allégé
- [x] Barre du haut sur une ligne au téléphone (✕, progression, « 3 / 10 »), le reste en petit dessous.
- [x] Espace insécable avant « ? ! : ; » dans la consigne de la question.
- Visuels non réduits : sur téléphone, ils sont sous la question et tiennent déjà dans la largeur.

### 8.3 Bouton « Accueil » en haut des écrans
- [x] Fin de partie : bouton « ← Accueil » en haut, comme dans la révision (compte et classement en avaient déjà un en haut).
- [x] Le bouton « retour » d'Android (et le geste de retour de l'iPhone) revient à l'écran précédent au lieu de fermer l'appli (`useScreenHistory`). « Accueil » remonte tout l'historique ouvert.
- [x] Essai par l'utilisateur sur téléphone.

### 8.4 Nouvel accueil : tous les thèmes
- [x] L'accueil devient une page avec tous les thèmes, regroupés par catégorie (à partir du registre), en cartes compactes. En haut : le compte (« Classements » viendra en 8.6).
- [x] Toucher un thème ouvre sa page : « ← Thèmes », titre, réglages repliés avec un résumé (`settingsSummary`), cartes de mode compactes. Arrêter une partie ou quitter la révision ramène à la page du thème.
- [x] Le dernier thème ouvert reste mémorisé (`dep:sec`) et mis en avant sur l'accueil.
- [x] Essai par l'utilisateur sur téléphone.

### 8.5 Fin de partie, compte et classement
- [x] Score moins haut, boutons en grille, liste « À revoir » limitée à 5 erreurs avec « Afficher les N autres ».
- [x] Compte, confidentialité et classement : « ← Accueil » (ou « ← Retour ») en haut à gauche comme ailleurs, espacements resserrés sur téléphone.
- [x] Essai par l'utilisateur sur téléphone.

### 8.6 Page de tous les classements
- [x] Accessible depuis l'accueil (bouton « Classements » à côté du compte). Sur la page d'un thème, chaque carte de mode garde son bouton « Classement ».
- [x] Par catégorie et par thème, le podium de chaque mode (classement par défaut), chargé quand le thème arrive à l'écran (`IntersectionObserver`), gardé le temps de la visite. `ScoreService.top` reçoit une taille.
- [x] « Voir tout » ouvre l'écran de classement du mode.
- [x] Essai par l'utilisateur sur téléphone.

## Phase 9 : catégorie Institutions, Cinéma et Chanson enrichis
Chaque nouveau jeu change la liste des classements : après `npm run rules`, l'utilisateur republie les règles dans la console Firebase.

### 9.1 Catégorie Institutions
- [x] Catégorie « Institutions » entre Histoire et Sciences ; item `QaItem` (question, réponse, 3 mauvaises réponses choisies à la main, explication).
- [x] Tolérance d'orthographe réglable question par question (`TextAnswer.exactFor`) : « Article 18 » n'est pas accepté pour « Article 16 ».
- [x] 158 questions en 6 domaines (Constitution, Président et gouvernement, Parlement, Conseil constitutionnel et justice, Élections et territoires, Histoire des Républiques) ; faits stables, sans titulaires actuels.
- [x] Correction courte (« Réponse : … » et l'explication) ; police réduite pour les questions longues ; révision en fiches à retourner.
- [x] Tests des données et règles régénérées (`npm run rules`).
- [x] Vérification visuelle : 375 px clair et sombre, accueil sur bureau.
- [x] Relecture des questions par l’utilisateur ; faits vérifiés sur le texte officiel de la Constitution (conseil-constitutionnel.fr), senat.fr, assemblee-nationale.fr et service-public.fr (Légifrance refuse les lectures automatiques).
- [x] À la demande de l'utilisateur : un seul jeu « Toutes les questions » (identifiant `instmelange` conservé) au lieu d'un jeu par domaine ; le domaine reste affiché au-dessus de chaque question.
- [x] 255 questions (97 de plus), faits vérifiés de la même façon.
- [x] Relecture des nouvelles questions par l'utilisateur.
- [ ] Règles republiées dans la console Firebase, puis essai sur téléphone.

### 9.2 Cinéma et Chanson : nouvelles questions
- [x] « Citez un film de… » devient « Quel film a réalisé… Ridley Scott ? » (chansons : « Quelle chanson interprète… »).
- [x] Question « Décennie » (années 1980…) pour les deux thèmes, sans tolérance d'orthographe, avec les décennies voisines en QCM.
- [x] Films : acteurs principaux (tout rôle listé est accepté, aucun autre acteur du film parmi les mauvaises réponses) et pays ; chansons : pays de l'interprète, une seule fois par interprète. Pas de question de pays pour une coproduction.
- [x] Nouveaux jeux `filmdecennie`, `filmacteur`, `filmpays`, `chantdecennie`, `chantpays` ; les anciens identifiants sont conservés ; le Mélange pose tous les types.
- [x] Tests, règles régénérées, vérification dans le navigateur.
- [x] Relecture des acteurs et des pays par l'utilisateur.
- [ ] Règles republiées, puis essai sur téléphone.

### 9.3 Plus d'œuvres
- [x] Listes de référence dans `scripts/refs/` (Oscars, Palmes d’or, César, AFI, Sight and Sound, box-office France et monde) et script de couverture `scripts/coverage_films.py`, qui renseigne aussi le champ `prix`
- [x] 598 films (237 français, 361 étrangers) : tous les Oscars du meilleur film, Palmes d’or et Grands Prix, César du meilleur film ; AFI 96 %, Sight and Sound 94 %, box-office France 91 %
- [x] Réglage « Films : tous / français / étrangers / primés » (seul « tous » compte pour le classement) ; ligne « Récompenses » sur la fiche
- [x] 246 chansons (138 de plus), sans paroles
- [x] Institutions : 25 questions sur les articles de la Constitution encore absents (5, 13, 14, 22, 27, 29, 31, 37, 46, 48, 50, 51-1, 53-1, 53-2, 55, 57, 59, 60, 67, 72-3, 74, 87, 88-1), vérifiées sur conseil-constitutionnel.fr : 86 articles sur 108 couverts au lieu de 63, 280 questions
- [x] `npm run rules`, `tsc` et `vitest` au vert (389 tests), essai dans le navigateur
- [ ] Relecture des listes par l’utilisateur, puis commit et push avec la 9.2
- [ ] Règles republiées dans la console Firebase, puis essai sur téléphone

## Phase 10 : cartes muettes des villes
Demande de l'utilisateur : placer les villes principales de France, d'Espagne, d'Allemagne, d'Italie, du Royaume-Uni et des États-Unis.
Choix validés : villes en **points visibles sans nom** à cliquer, environ 30 villes par pays, un thème par pays, 4 jeux.

- [x] Nouvelle couche `point` de la typologie `geo-map` : chaque `switch` sur `layer.kind` se termine par `assertNever`. Les thèmes existants ne changent pas.
- [x] Données `villes-<pays>.json` (`fr`, `es`, `de`, `it`, `uk`, `us`) : nom français, noms locaux acceptés, région, statut, latitude et longitude.
  - 33 villes pour la France, 31 pour l'Espagne, 31 pour l'Allemagne, 30 pour l'Italie, 31 pour le Royaume-Uni, 42 pour les États-Unis.
  - Les villes trop serrées pour un téléphone sont écartées : Duisbourg, Bochum, Wuppertal, Bradford, Messine.
- [x] Script `scripts/build_city_maps.py` (Python pur) :
  - régions reconstituées à partir des unités Natural Earth 10m, en annulant les arêtes communes ;
  - projection d'Albers par pays, avec les Canaries en médaillon ;
  - pour les États-Unis, points projetés comme `us-states.json`. Le calcul du repère est extrait dans `layout()` de `build_us_map.py`, qui produit toujours un fichier identique.
- [x] Fabrique `core/themes/cities.ts` (`makeCitiesTheme`) et 6 thèmes (`core/themes/villes.ts`), enregistrés après les fleuves américains. Jeux :
  - placer la ville ;
  - nommer la ville allumée ;
  - ville → région, Land ou État (sans les villes qui portent le nom de leur région : Berlin, Madrid, New York…) ;
  - mélange.
  - Raccourcis de zoom : « Rhin » (Allemagne) et « Nord-Est » (États-Unis).
- [x] Rendu `GeoPaths` : un point est un tracé de longueur nulle à bout rond, de taille constante quel que soit le zoom. Les points marqués passent au-dessus des autres. Après un mauvais clic sur une ville voisine, la carte zoome sur les deux.
- [x] Feuille `points.css`, avec les jetons existants seulement ; mini-carte de l'accueil avec les points ; « Land » et « État » gardent leur majuscule dans la correction (`AttributeRow.keepCase`).
- [x] Tests `villes.test.ts` (points dans le repère, un tracé par région, noms locaux, fiche, éligibilité) ; `npm run rules` : 481 classements (126 de plus). `tsc` et `vitest` au vert (455 tests).
- [x] Vérification dans le navigateur (Edge sans interface) :
  - page du thème et partie « placer » avec un mauvais clic, en clair sur bureau ;
  - partie « nommer », en sombre à 375 px ;
  - révision avec le zoom « Rhin » et une sélection depuis le tableau.
- [x] Règles republiées dans la console Firebase par l'utilisateur, puis commit.
- [x] Correction : la liste `boards` d'un profil était limitée à 400 dans `firestore.rules`, pour 481 classements. Limite portée à 1000, avec un test qui la compare au registre.
- [x] Règles republiées dans la console Firebase par l'utilisateur après cette correction.
- [ ] Relecture des listes de villes et des régions par l'utilisateur.
- [ ] Essai sur téléphone.

## Phase 11 : pseudo définitif après le premier résultat classé
Demande de l'utilisateur : ne plus permettre de changer de pseudo, pour ne plus avoir à réécrire tous les résultats du joueur en une seule transaction (risque de dépasser les limites des règles Firestore).
Choix validé : le changement reste possible tant que le joueur n'a aucun résultat classé.

- [x] Règle dans `core/online/pseudo.ts` (`pseudoLocked`), erreur `pseudo-locked` et `AuthService.canChangePseudo`.
- [x] Règles Firestore : pseudo figé dès que `boards` n'est plus vide, `boards` ne peut que grandir, recopie du pseudo dans les résultats supprimée.
- [x] Page « Compte » : bouton « Changer de pseudo » seulement sans résultat classé, avertissement à la saisie du pseudo, page « Confidentialité » corrigée.
- [x] Suppression du compte par lots (`core/online/batches.ts`), profil effacé en dernier pour pouvoir reprendre après un échec.
- [x] Relecture : texte du premier choix de pseudo corrigé, et pseudo relu sur le serveur si l'appareil ignorait qu'il est définitif.
- [x] `tsc` et `vitest` au vert (466 tests) ; pages du compte vérifiées en clair et en sombre, à 375 et 820 px, avec un faux compte.
- [x] Règles republiées dans la console Firebase par l'utilisateur, avant le push.
- Limite connue : un client modifié peut encore contourner le verrou (supprimer puis recréer son profil, ou ne pas remplir `boards`). Il ne peut toucher qu'à ses propres résultats.
- [ ] Essai réel : changement de pseudo sans résultat, refus après un résultat classé, partie classée, suppression d'un compte.

## Phase 12 : socle multilingue et anglais
Demande de l'utilisateur : ouvrir l'appli à l'anglais, puis à l'espagnol, l'allemand et l'italien, et en faire une appli Android (phases 13 et 14).
Choix validés :
- thèmes universels seulement (15 sur 21) ; départements, fleuves et rivières, présidents, rois, institutions et chansons restent en français ;
- classements communs à toutes les langues, sans changement des règles Firestore ;
- pas de relecteur : noms croisés avec des sources publiques, cas douteux présentés à l'utilisateur avant publication ;
- ordre : anglais, puis Android, puis les trois autres langues.

- [x] **12.1 Filet de sécurité** (`src/frozen/`) : contenu français de chaque thème (énoncés, réponses, choix, fiches, classements), messages du moteur et textes des écrans, figés dans `src/frozen/fr/`. Une différence est une régression ; si elle est voulue, relire le diff puis `npx vitest run src/frozen -u` (dans cet ordre, sinon toute la suite est relancée).
  - Non couverts, car ils dépendent d'un clic ou du réseau, à contrôler à la main en 12.3 : autres vues de la connexion (inscription, mot de passe oublié), page du compte après réponse du serveur, messages de `useRankedGame`, classements hors ligne.
- [x] **12.2 Mécanique** : textes par langue dans `core/i18n/` (une clé absente est une erreur de `tsc`), `canonFor(langue)` et `judge` par langue (`pseudoKey` reste français), 15 thèmes universels fonctions de la langue, `createRegistry(langue)`, durées, rangs et pluriels, éligibilité toujours calculée sur les données françaises.
  - Champ `locale` sur chaque thème, au lieu de la liste `locales` prévue : un thème sur la France est déclaré « fr » et disparaît des autres langues.
  - Éprouvée avec une fausse langue (`pseudoPack.ts`, tests seulement) : aucun texte français oublié dans les thèmes, mêmes classements.
- [x] **12.3 Interface** : tous les écrans et les messages du moteur suivent la langue (`ui/i18n/`, dictionnaires dans `core/i18n/fr/`). Langue forcée par `?lang=`, sinon mémorisée (`ecolier:langue`), sinon celle du navigateur, sinon le français. Titre de page, `<html lang>`, e-mails et fenêtre de connexion Firebase suivent aussi.
  - Le menu des langues reste invisible tant que `OFFERED` (`core/i18n/load.ts`) ne contient que le français.
  - `src/frozen/translated.test.ts` rend chaque écran avec la fausse langue : un texte français oublié fait échouer le test.
  - Restent en français dans le code : textes propres aux thèmes sur la France (outre-mer, grands fleuves, préfecture, plaque, fiche des institutions) et manifeste de l'appli.
- [x] **12.4 Contenu anglais** : sources croisées (Unicode CLDR, Wikidata), tableau périodique en premier, liste des cas douteux.
  - Fait : interface, moteur, confidentialité et textes des 15 thèmes (`core/i18n/en/`) ; données du tableau périodique (`scripts/i18n-elements.mjs`, Wikidata croisé avec PubChem).
  - Orthographe des éléments : IUPAC (Aluminium, Caesium, Sulfur) ; Aluminum, Cesium, Sulphur et Wolfram acceptés.
  - Un thème n'apparaît en anglais qu'une fois inscrit dans `ready` (`core/i18n/en/index.ts`). `translations.test.ts` cherche le français oublié et les réponses confondues.
  - Fait aussi : pays, capitales et monnaies (`scripts/i18n-countries.mjs` : CLDR, Wikidata, GeoNames), États (`scripts/i18n-states.mjs`) et fleuves américains (écrits à la main, embouchures vérifiées dans Wikidata).
  - Un nom français trop proche d'une autre réponse n'est pas accepté hors du français : « Chine » validait « Chile ».
  - Capitale de la Guinée équatoriale : Ciudad de la Paz depuis janvier 2026 (Malabo reste accepté), en français comme en anglais.
  - Fait aussi : les six cartes de villes et leurs régions (`scripts/i18n-cities.mjs` : Wikidata par nom et coordonnées, contrôlé par Wikipédia et CLDR), les os (écrits à la main, noms vérifiés dans Wikidata), les présidents américains et les chanceliers.
  - Fait aussi : les 598 films (`scripts/i18n-films.mjs` : Wikidata, film confirmé par le réalisateur et l'année, croisé avec Wikipédia ; choix manuels dans `i18n-films-fix.mjs`) et les noms de personnes écrits autrement en anglais (Andrei Tarkovsky).
  - Un film connu en anglais sous son titre français le garde (Les Diaboliques). Titre français toujours accepté.
- [ ] **12.5 Publication** : langue cachée du menu tant qu'elle n'est pas complète et contrôlée.
  - Fait : l'anglais est proposé (`OFFERED` dans `core/i18n/load.ts`) et s'ouvre seul dans un navigateur en anglais ; un test refuse une langue incomplète. Nom et description traduits dans le manifeste.
  - Relecture : quitter l'accueil abandonne le téléchargement d'une langue (la page devenait vide sur un thème français) ; « & » vaut « and », formes courtes et noms français acceptés en anglais.
  - Reste : essai sur téléphone (changer de langue, partie classée et connexion en anglais).

## Phase 13 : appli Android (Google Play)
Enveloppe *Trusted Web Activity* (Bubblewrap) autour du site : les langues et les mises à jour arrivent sans nouvelle version. 13 ans et plus ; comptes en ligne toujours réservés aux 15 ans et plus.
- [ ] **13.1 Site** : dépôt `ClemDaKing.github.io` avec `.well-known/assetlinks.json`, adresses directes pour la confidentialité et la suppression de compte, manifeste complété.
  - [x] Adresses directes `?page=confidentialite` et `?page=supprimer-compte` (`ui/pageAddress.ts`), avec `&lang=en` pour l'anglais. Un paramètre et non un chemin : GitHub Pages répondrait 404.
  - [x] Page « Supprimer mon compte » lisible sans connexion : étapes, données effacées, données gardées (exigence de Google Play). Confidentialité complétée : nom de l'appli, sauvegardes de Google (180 jours) et adresses IP de connexion.
  - [x] Manifeste : `id` (l'adresse de départ actuelle, pour garder l'identité des applis déjà installées), `categories`, `dir`.
  - [x] Nouveau nom, choisi par l'utilisateur : **Curioquiz** (avant : « Table d'écolier »). L'adresse du site et les clés de stockage (`ecolier:…`, `dep:…`) ne changent pas, pour garder les records et les applis installées. Paquet Android prévu : `io.github.clemdaking.curioquiz`.
  - [x] Recherche de marque (INPI, TMview) et nom public du projet dans la console Firebase : confirmés par l'utilisateur le 2026-12-31.
  - [x] Contact par e-mail au lieu de la page GitHub, publique et réservée aux comptes GitHub (`core/contact.ts`, un seul endroit).
  - [x] Relecture avant publication : un compte sans pseudo peut se déconnecter et se supprimer (`FirstPseudo.tsx`), retour sur une adresse directe après rechargement, « curioquiz » refusé même à l'intérieur d'un pseudo, confidentialité plus exacte (Google Fonts, compte Google, délais d'effacement).
  - [ ] Remplacer l'adresse de contact provisoire par une adresse au nom de Curioquiz.
  - [ ] Relecture par l'utilisateur des textes de confidentialité et de suppression.
  - [x] Dépôt `ClemDaKing.github.io` : `.nojekyll` (sinon GitHub Pages ignore `.well-known`) et `assetlinks.json` avec l'empreinte de la clé de l'utilisateur, lu correctement par Google le 2026-12-31.
  - [ ] Ajouter à `assetlinks.json` l'empreinte de la clé de Google Play (13.3), sinon l'appli du magasin affichera une barre d'adresse.
- [x] **13.2 Appli** : projet séparé, clé de signature hors de Git, essai de la connexion Google sur téléphone avant d'aller plus loin.
  - [x] Outils dans `C:\Users\Clem\curioquiz-outils` (Java 17, SDK Android 36, Bubblewrap 1.28.1, Gradle), sans toucher à Android Studio.
  - [x] Projet `Claude_Code/Curioquiz-Android` : tout part de `twa-manifest.json` (`outils/generer.cjs`, puis `outils/assembler.sh`). Paquet `io.github.clemdaking.curioquiz`, Android 7 et plus, sans notification ni permission sensible.
  - [x] Clé de signature créée par l'utilisateur (`outils/creer-cle.cmd`), hors de Git ; appli signée (`outils/signer.cmd`), signature identique à la preuve.
  - [ ] Copie de `C:\Users\Clem\curioquiz-cle` ailleurs que sur ce PC (utilisateur).
  - [x] Essai sur téléphone confirmé par l'utilisateur le 2026-12-31 : plein écran sans barre d'adresse, connexion Google, bouton retour, hors ligne, mode sombre.
- [ ] **13.3 Google Play** : compte développeur, fiche, test interne, puis test fermé (12 testeurs pendant 14 jours).
  - [x] Fiche prête en français et en anglais dans `Curioquiz-Android/fiche` : textes, icône, bandeau, 6 captures par langue, réponses proposées aux formulaires.
  - [ ] Compte développeur personnel (utilisateur : 25 $ et vérification d'identité).
  - [ ] Test interne avec `sortie/curioquiz.aab`, puis empreinte de la clé de Google Play ajoutée à `assetlinks.json`.
  - [ ] Test fermé : 12 testeurs inscrits sans interruption pendant 14 jours, puis demande d'accès à la production.

## Phase 14 : espagnol, allemand, italien
Une langue = une étape, même méthode qu'en 12.4.
- [x] **14.1 Espagnol** : interface tutoyée, pages légales et les 15 thèmes universels (`core/i18n/es/`, `data/i18n/es/`), proposé dans le menu et ouvert seul dans un navigateur en espagnol.
  - Noms de lieux recommandés par la RAE (Misisipi, Hawái, Pekín, Costa de Marfil) ; usages d'Amérique, noms locaux et noms français acceptés.
  - Films : titre d'Espagne affiché, titres d'Amérique et original acceptés. 190 titres choisis à la main (`scripts/i18n-films-es.mjs`), contrôlés dans l'introduction de l'article Wikipédia espagnol.
  - Autres choix manuels dans `scripts/i18n-fix-es.mjs`. Scripts corrigés : nom court d'une monnaie (premier mot en espagnol et en italien), régions CLDR marquées « provisional ».
  - Écrire exactement la réponse d'un autre item n'est plus pris pour une faute de frappe (« Radio » pour « Rodio », « Noreste » pour « Noroeste ») : `core/question.ts`, sauf en français et en anglais, inchangés.
  - [ ] Relecture par une personne hispanophone.
  - [ ] Essai sur téléphone.
- [x] **14.2 Allemand** : même contenu que l'espagnol (`core/i18n/de/`, `data/i18n/de/`), tutoiement, proposé dans le menu et ouvert seul dans un navigateur en allemand.
  - Noms d'usage courant affichés (Mailand, Elfenbeinküste, Kap Verde) ; noms officiels, locaux, français et anciennes orthographes acceptés. Choix manuels dans `scripts/i18n-fix-de.mjs` et `scripts/i18n-films-de.mjs`.
  - Réponses tapées sans trémas : « Koeln » vaut « Köln » (`core/normalize.ts`, en allemand seulement). Un titre de film est accepté sans son sous-titre (« Vertigo »).
  - Un nom garde sa majuscule partout ; les embouchures s'écrivent sans article (« mündet in den **Mississippi** »).
  - [ ] Relecture par une personne germanophone.
  - [ ] Essai sur téléphone.
- [x] **14.3 Italien** : même contenu que l'espagnol et l'allemand (`core/i18n/it/`, `data/i18n/it/`), tutoiement, proposé dans le menu et ouvert seul dans un navigateur en italien.
  - Noms d'usage courant affichés (Costa d'Avorio, Repubblica Ceca, Monaco di Baviera) ; noms officiels, locaux et français acceptés. Choix manuels dans `scripts/i18n-fix-it.mjs` et `scripts/i18n-films-it.mjs`.
  - Un titre de film est accepté sans son sous-titre (« Rebecca »). Les embouchures gardent leur article, contracté sur la fiche (« sfocia **nel** Mississippi », « **nell'**oceano Atlantico »).
  - [ ] Relecture par une personne italophone.
  - [ ] Essai sur téléphone.
- [x] **14.4 Corrections après traduction** : l'Ohio n'est plus proposé comme sa propre embouchure (le Missouri le remplace, toujours 4 choix) ; dollar américain accepté pour le Panama en espagnol et en allemand ; « Todos (n) » au réglage des éléments en espagnol.
- [x] **14.5 Mauvais choix des QCM** : un affluent de France n'est plus proposé comme sa propre embouchure (Vienne, Sarthe, Oise, Saône, Tarn, Moselle ; écart voulu avec le prototype) ; au Panama, le dollar américain, accepté en saisie, n'est plus un mauvais choix ; il est accepté aussi en anglais. Contrôlé par `core/themes/distractors.test.ts`. Chansons en duo : « Dalida » et « Angèle », acceptées seules en saisie, ne sont plus de mauvais choix pour « Paroles, paroles » et « Tout oublier », et ces titres comptent parmi leurs chansons.

## Phase 15 : corrections de l'audit mobile
Audit du 30 décembre 2026 (site publié, 375 px). Tout le CSS va dans `src/styles/touch.css`, importée en dernier : les feuilles du prototype restent intactes.
- [x] **15.1 Cartes au téléphone** : boutons de zoom sous la carte (ils cachaient l'Alsace, la Moselle, Belfort, Barcelone, Palma et Berlin), ville la plus proche choisie dans un rayon de 22 px au doigt et de 11 px à la souris (Washington répondait Baltimore, Wiesbaden répondait Mayence), défilement de la page permis sur une carte non zoomée.
  - [ ] Essai sur téléphone : faire défiler la page avec le doigt sur la carte, pincer pour zoomer, toucher deux villes voisines.
- [x] **15.2 Frises et tableau** : dates pour se déplacer dans les frises de plus de deux écrans (22 écrans pour les rois), fondu sur les bords qui cachent une suite (`ui/hooks/useScrollBox.ts`). Le tableau périodique se recentre comme les frises : dans « Tableau muet », la case allumée pouvait être hors écran.
- [x] **15.3 Reprendre une partie** : partie en cours mémorisée à chaque réponse (`core/savedGame.ts`, clé `ecolier:partie`, une seule partie), bouton « Reprendre la partie » sur la page du thème. Une question déjà corrigée n'est pas reposée. Page de confidentialité complétée. Compte pour le record, pas pour le classement.
- [x] **15.4 Accessibilité et saisie** : verdict annoncé, focus sur la question puis sur le score, révision au clavier, zones tactiles de 44 px (cases du tableau périodique : 36 px), ✓ et ✕ en plus des couleurs, correction automatique désactivée, marges de l'encoche, carte de révision qui ne fait plus sauter la page jusqu'au tableau. En plus : le nom de l'item touché s'écrit sur le visuel de révision (`ui/hooks/useItemNote.ts`).
- [x] **15.5 Textes et contrastes** : consignes sans « cliquez » ni « molette » (français et anglais) ; étiquettes, bord des champs et texte d'exemple plus contrastés ; limites des départements et des États en gris fin (0,6 px), choix de l'utilisateur sur captures : écart voulu avec le prototype.

## Phase 16 : progression du joueur
Sans série quotidienne, points, badges ni notifications. Les clés `dep:best:<mode>` et `dep:sec` ne changent pas ; pas de règles Firebase à republier.
- [x] **16.1 Record en fin de partie** : premier record, « Nouveau record ! » avec le précédent, ou « Votre record : 18 / 20 » (`recordResult`, `ui/RecordNote.tsx`). Rien après « Rejouer mes erreurs » ni pour un record à zéro.
- [x] **16.2 Questions acquises** (`core/mastery.ts`, clé `ecolier:acquis:<thème>`) : deux bonnes réponses données deux jours différents ; une erreur recule d'un cran, une absence ne retire rien. Barre sur la page du thème, pourcentage sur l'accueil.
- [x] **16.3 Partie « À revoir »** (`core/reviewGame.ts`) : questions vues mais non acquises, tous jeux du thème confondus, les ratées d'abord, sans record ni classement. Une question réussie dans la journée n'est reposée que le lendemain. Le nombre de questions et la façon de répondre sont suivis, pas les filtres du thème.
