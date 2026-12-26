// Types du moteur de quiz. Aucune dépendance au DOM ni à React.
// Les fonctions des interfaces sont écrites en syntaxe « méthode » : un thème
// typé sur ses propres items (DepItem, RivItem…) reste ainsi assignable au type
// général du registre (Theme).

import type { BaseItem, Continent, Famille } from './items';
import type { Rng } from './random';

export type { BaseItem, BoneItem, CityItem, Continent, CountryItem, DepItem, ElementItem, Famille, GeoItem, LeaderItem, QaItem, RivItem, StateItem, WorkItem } from './items';

/** Ce qui est montré à l'élève : du texte, une plaque d'immatriculation, un drapeau, ou rien. */
export type Subject =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'plate'; readonly num: string }
  | { readonly kind: 'flag'; readonly code: string }
  | { readonly kind: 'none' };

/** Fiche descriptive d'un item (après une réponse ou en révision). */
export type Fiche =
  | { readonly kind: 'dep'; readonly num: string; readonly nom: string; readonly pref: string; readonly dom: boolean }
  | { readonly kind: 'riv'; readonly fleuve: boolean; readonly title: string; readonly dest: string; readonly note: string }
  | { readonly kind: 'country'; readonly code: string; readonly nom: string; readonly continent: Continent }
  | { readonly kind: 'attributes'; readonly title: string; readonly rows: readonly AttributeRow[] }
  | { readonly kind: 'qa'; readonly reponse: string; readonly explication: string }
  | { readonly kind: 'leader'; readonly tag: string; readonly nom: string; readonly details: readonly string[] }
  | { readonly kind: 'element'; readonly z: number; readonly symbole: string; readonly nom: string; readonly famille: Famille; readonly familleLabel: string };

/** Ligne d'une fiche d'attributs. */
export interface AttributeRow {
  readonly label: string;
  readonly value: string;
  /** Libellé gardé tel quel dans la correction, sans minuscule (nom propre : « Land », « État »). */
  readonly keepCase?: boolean;
}

export type QuestionCount = 10 | 20 | 'all';
export type AnswerStyle = 'qcm' | 'type';

export interface GameOptions {
  readonly count: QuestionCount;
  readonly style: AnswerStyle;
  /** Inclure l'outre-mer (départements). */
  readonly dom: boolean;
  /** Seulement les 5 grands fleuves (cours d'eau). */
  readonly grands: boolean;
  /** Continent retenu (pays). */
  readonly continent: Continent | 'all';
  /** Éléments retenus : les 20 ou 36 premiers, ou tous (tableau périodique). */
  readonly elements: ElementRange;
  /** Films retenus : tous, français, étrangers ou primés (cinéma). */
  readonly films: FilmFilter;
}

export type FilmFilter = 'all' | 'fr' | 'etranger' | 'primes';

export type ElementRange = 20 | 36 | 'all';

/** Catégorie d'un thème : premier niveau de navigation de l'accueil. */
export type Category = 'geo' | 'histoire' | 'institutions' | 'sciences' | 'culture';

/** Catégories dans l'ordre d'affichage, avec leur libellé. */
export const CATEGORIES: readonly { readonly id: Category; readonly label: string }[] = [
  { id: 'geo', label: 'Géographie' },
  { id: 'histoire', label: 'Histoire' },
  { id: 'institutions', label: 'Institutions' },
  { id: 'sciences', label: 'Sciences' },
  { id: 'culture', label: 'Culture' },
];

/** Réglage optionnel qu'un thème affiche sur l'accueil. */
export type ThemeSetting = 'count' | 'dom' | 'grands' | 'continent' | 'elements' | 'films';

/** Réponse par clic sur la carte. */
export interface ClickAnswer {
  readonly kind: 'click';
}

/** Réponse par QCM ou saisie libre. */
export interface TextAnswer<I> {
  readonly kind: 'text';
  /** Désactive la tolérance d'orthographe (numéros). */
  readonly exact: boolean;
  /** Règle `exact` question par question (nombres et dates parmi des réponses en toutes lettres). */
  exactFor?(it: I): boolean;
  readonly placeholder: string;
  right(it: I): string;
  /** Autres graphies acceptées en saisie. */
  alt(it: I): readonly string[];
  /** Réponses possibles parmi lesquelles tirer les distracteurs. */
  pool(it: I, opts: GameOptions): readonly string[];
}

/** Choix parmi des visuels (toujours un QCM, quel que soit le style de réponse). */
export interface PickAnswer<I> {
  readonly kind: 'pick';
  readonly display: 'flag';
  /** Valeur de la bonne réponse (code du drapeau…). */
  right(it: I): string;
  pool(it: I, opts: GameOptions): readonly string[];
  /** Nom lisible d'une valeur, gardé dans la liste des erreurs. */
  label(value: string): string;
}

export interface QuestionKind<I> {
  readonly label: string;
  readonly answer: ClickAnswer | TextAnswer<I> | PickAnswer<I>;
  /** La carte est affichée ; `lit` : l'item est allumé et le reste estompé. */
  readonly map: 'none' | 'show' | 'lit';
  /** Texte d'aide sous la question quand la carte est affichée. */
  readonly help: string;
  /** Sujet de la question ; `rng` sert aux sujets tirés au hasard (une année du mandat…). */
  subject(it: I, rng: Rng): Subject;
  /** Item compatible avec ce type (absent : tous). */
  eligible?(it: I): boolean;
}

export interface Mode {
  /** Identifiant global, utilisé dans la clé de record `dep:best:<id>`. */
  readonly id: string;
  readonly title: string;
  readonly kinds: readonly string[];
  readonly desc?: string;
  readonly example?: readonly [Subject, Subject];
  /** Grande carte avec mini-carte sur l'accueil. */
  readonly big?: boolean;
}

export interface ReviewCell {
  readonly text: string;
  /** `flag` : `text` est le code du drapeau à afficher. */
  readonly style: 'plain' | 'num' | 'strong' | 'flag';
}

export interface ReviewSpec<I> {
  readonly title: string;
  readonly placeholder: string;
  /** Texte de la carte « Réviser » sur l'accueil. */
  readonly cardDesc: string;
  readonly columns: readonly string[];
  /** Invitation affichée tant que rien n'est sélectionné. */
  readonly hint: string;
  /** Ne pas afficher la fiche de l'item sélectionné : les réponses se révèlent sur le visuel. */
  readonly hideFiche?: boolean;
  cells(it: I): readonly ReviewCell[];
  /** Remarque sous la fiche de l'item sélectionné (absent ou `null` : aucune). */
  note?(it: I): string | null;
  /** Texte de recherche, déjà normalisé par `canon`. */
  searchKey(it: I): string;
}

export interface ThemeBase<I extends BaseItem> {
  /** Identifiant, mémorisé dans `dep:sec`. */
  readonly id: string;
  /** Titre de l'accueil quand l'onglet du thème est ouvert. */
  readonly title: string;
  readonly tab: string;
  readonly category: Category;
  readonly intro: string;
  readonly items: readonly I[];
  readonly modes: readonly Mode[];
  readonly kinds: Readonly<Record<string, QuestionKind<I>>>;
  readonly settings: readonly ThemeSetting[];
  readonly review: ReviewSpec<I>;
  /** Items retenus selon les options (outre-mer, grands fleuves…). */
  pool(opts: GameOptions): readonly I[];
  fiche(it: I): Fiche;
  /** Nom affiché quand l'élève clique ou choisit un mauvais item. */
  pickedName(it: I): string;
}

import type { AttributeQuizTheme, ChronologyTimelineTheme, GeoMapTheme, StructuredMatrixTheme, VisualIdentTheme } from './typologies';

export type { AttributeField, AttributeQuizTheme, ChronologyTimelineTheme, GeoLayer, GeoMapTheme, MatrixCell, StructuredMatrixTheme, TimeSpan, VisualIdentTheme } from './typologies';

/** Vue commune à tous les thèmes, pour le moteur générique (file, questions, session, révision). */
export type AnyTheme = ThemeBase<BaseItem>;

/** Union discriminée sur `typology` : une variante par typologie. */
export type Theme = GeoMapTheme | VisualIdentTheme | StructuredMatrixTheme | ChronologyTimelineTheme | AttributeQuizTheme;
export type Typology = Theme['typology'];
