# Table d'écolier : quiz de culture générale

Application de quiz éducatifs, jouable dans le navigateur, sur ordinateur comme sur téléphone.

**▶ Jouer en ligne : https://clemdaking.github.io/AppliCultureGenerale/**

## Les thèmes

| Catégorie | Thème | Ce qu'on apprend |
|-----------|-------|------------------|
| Géographie | **Départements** | Situer les 101 départements sur la carte, leurs numéros et leurs préfectures |
| Géographie | **Fleuves et rivières** | Situer les cours d'eau de France et savoir où ils se jettent |
| Géographie | **États-Unis** | Les 50 États : carte, capitales et abréviations postales |
| Géographie | **Fleuves américains** | Situer 18 grands cours d'eau des États-Unis et savoir où ils se jettent |
| Géographie | **Drapeaux** | Reconnaître les drapeaux des 195 pays du monde |
| Histoire | **Présidents** | Les présidents de la Ve République, leur ordre et leurs dates |
| Histoire | **Présidents US** | Les 47 présidences des États-Unis |
| Histoire | **Chanceliers** | Les chanceliers allemands depuis 1949 |
| Histoire | **Rois de France** | Les rois, d'Hugues Capet à Louis-Philippe, et leurs dynasties |
| Sciences | **Tableau périodique** | Placer les 118 éléments, leurs symboles et leurs numéros atomiques |
| Sciences | **Os du corps** | Situer et nommer 25 os du squelette |
| Culture | **Culture générale** | Capitales, monnaies et continents des pays du monde |
| Culture | **Cinéma** | 108 films : leur réalisateur et leur année de sortie |
| Culture | **Chanson** | 108 chansons : leur interprète et leur année de sortie |

Chaque thème propose plusieurs modes de jeu (clic sur la carte ou le visuel, 4 choix, réponse à taper) et un mode **Réviser** pour apprendre avant de jouer. Les meilleurs scores sont gardés dans le navigateur.

## Lancer le projet en local

Il faut [Node.js](https://nodejs.org/) (version 22 ou plus).

```bash
npm install      # une seule fois, installe les dépendances
npm run dev      # lance l'application sur http://localhost:5173
```

Autres commandes :

```bash
npm test             # lance les tests (Vitest)
npm run typecheck    # vérifie les types TypeScript
npm run build        # construit le site dans dist/
```

## Organisation du code

```
legacy/index.html   prototype d'origine, référence de non-régression (ne pas modifier)
src/data/           données brutes (JSON, tracés SVG), aucune logique
src/core/           moteur de quiz en TypeScript pur, sans React ni DOM
src/styles/         CSS : tokens de couleurs et une feuille par vue
src/ui/             composants React, un renderer par typologie
src/pwa/            appli installable : service worker et sa construction au build
scripts/            outils ponctuels (extraction des données, tracés, icônes)
```

Le moteur (`src/core/`) ne dépend ni de React ni du navigateur : il pourrait être réutilisé tel quel dans une application mobile. L'interface (`src/ui/`) l'appelle, jamais l'inverse.

Les thèmes reposent sur cinq **typologies** :

| Typologie | Thèmes |
|-----------|--------|
| `geo-map` | Départements, Fleuves et rivières, États-Unis, Fleuves américains, Os du corps |
| `visual-ident` | Drapeaux |
| `structured-matrix` | Tableau périodique |
| `chronology-timeline` | Présidents, Présidents US, Chanceliers, Rois de France |
| `attribute-quiz` | Culture générale, Cinéma, Chanson |

Pour ajouter un thème d'une typologie existante, il suffit d'écrire ses données dans `src/data/themes/` et sa définition dans `src/core/themes/` (avec sa catégorie), puis de l'enregistrer dans `src/core/registry.ts`. Pour une nouvelle frise de dirigeants, la fabrique `makeLeaderTheme` (`src/core/themes/leaders.ts`) fait l'essentiel. L'accueil, les catégories et la révision se construisent à partir du registre, et un test commun (`src/core/themes/contract.test.ts`) vérifie automatiquement chaque thème enregistré.

Les règles du projet sont détaillées dans [`CLAUDE.md`](CLAUDE.md), et l'historique de la migration dans [`PLAN.md`](PLAN.md).

## Installer l'appli sur son téléphone

Le site est une appli installable (PWA) : une fois installée, elle s'ouvre comme une appli, avec son icône, et fonctionne **hors ligne**.

- **Android (Chrome)** : ouvrir le site, puis menu ⋮ → **Installer l'application** (ou « Ajouter à l'écran d'accueil »).
- **iPhone (Safari)** : ouvrir le site, puis bouton Partager → **Sur l'écran d'accueil**.
- **Ordinateur (Chrome, Edge)** : icône d'installation au bout de la barre d'adresse.

Les records restent enregistrés sur l'appareil. Après une mise à jour du site, la nouvelle version est prise en compte à la prochaine ouverture de l'appli.

## Publication

À chaque envoi sur la branche `main`, GitHub Actions vérifie les types, lance les tests, construit le site et le publie sur GitHub Pages (voir [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). Si un test échoue, rien n'est publié.

## Technologies

Vite, React, TypeScript (mode strict) et Vitest.

## Crédits

- Cours d'eau : © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Carte et cours d'eau des États-Unis : [Natural Earth](https://www.naturalearthdata.com/) (domaine public).
- Squelette : dessin de Mariana Ruiz Villarreal (LadyofHats), [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Human_skeleton_front_-_no_labels.svg) (domaine public).
- Drapeaux : [flag-icons](https://github.com/lipis/flag-icons), licence MIT (voir `public/flags/LICENSE-flag-icons.txt`).
- Polices : [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible) et [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), via Google Fonts.
