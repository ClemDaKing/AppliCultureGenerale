// Types du moteur de quiz. Aucune dépendance au DOM ni à React.
// Les fonctions des interfaces sont écrites en syntaxe « méthode » : un thème
// typé sur ses propres items (DepItem, RivItem) reste ainsi assignable au type
// général du registre (Theme).

/** Item minimal : tout élément interrogeable a un identifiant unique dans son thème. */
export interface BaseItem {
  readonly id: string;
}

/** Département (identifiant = numéro). */
export interface DepItem extends BaseItem {
  readonly kind: 'dep';
  readonly num: string;
  readonly nom: string;
  readonly pref: string;
  readonly alt: readonly string[];
  /** Département d'outre-mer : absent de la carte. */
  readonly dom: boolean;
}

/** Fleuve ou rivière (identifiant = clé). */
export interface RivItem extends BaseItem {
  readonly kind: 'riv';
  readonly key: string;
  readonly nom: string;
  readonly art: string;
  /** Article + nom, par exemple « la Loire ». */
  readonly label: string;
  readonly dest: string;
  readonly note: string;
  /** L'un des 5 grands fleuves. */
  readonly big: boolean;
  /** Se jette dans la mer (fleuve) plutôt que dans un cours d'eau (rivière). */
  readonly fleuve: boolean;
}

export type GeoItem = DepItem | RivItem;

/** Ce qui est montré à l'élève : du texte, une plaque d'immatriculation, ou rien. */
export type Subject =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'plate'; readonly num: string }
  | { readonly kind: 'none' };

/** Fiche descriptive d'un item (après une réponse ou en révision). */
export type Fiche =
  | { readonly kind: 'dep'; readonly num: string; readonly nom: string; readonly pref: string; readonly dom: boolean }
  | { readonly kind: 'riv'; readonly fleuve: boolean; readonly title: string; readonly dest: string; readonly note: string };

export type QuestionCount = 10 | 20 | 'all';
export type AnswerStyle = 'qcm' | 'type';

export interface GameOptions {
  readonly count: QuestionCount;
  readonly style: AnswerStyle;
  /** Inclure l'outre-mer (départements). */
  readonly dom: boolean;
  /** Seulement les 5 grands fleuves (cours d'eau). */
  readonly grands: boolean;
}

/** Réglage optionnel qu'un thème affiche sur l'accueil. */
export type ThemeSetting = 'dom' | 'grands';

/** Réponse par clic sur la carte. */
export interface ClickAnswer {
  readonly kind: 'click';
}

/** Réponse par QCM ou saisie libre. */
export interface TextAnswer<I> {
  readonly kind: 'text';
  /** Désactive la tolérance d'orthographe (numéros). */
  readonly exact: boolean;
  readonly placeholder: string;
  right(it: I): string;
  /** Autres graphies acceptées en saisie. */
  alt(it: I): readonly string[];
  /** Réponses possibles parmi lesquelles tirer les distracteurs. */
  pool(it: I, opts: GameOptions): readonly string[];
}

export interface QuestionKind<I> {
  readonly label: string;
  readonly answer: ClickAnswer | TextAnswer<I>;
  /** La carte est affichée ; `lit` : l'item est allumé et le reste estompé. */
  readonly map: 'none' | 'show' | 'lit';
  /** Texte d'aide sous la question quand la carte est affichée. */
  readonly help: string;
  subject(it: I): Subject;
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
  readonly style: 'plain' | 'num' | 'strong';
}

export interface ReviewSpec<I> {
  readonly title: string;
  readonly placeholder: string;
  /** Texte de la carte « Réviser » sur l'accueil. */
  readonly cardDesc: string;
  readonly columns: readonly string[];
  cells(it: I): readonly ReviewCell[];
  /** Texte de recherche, déjà normalisé par `canon`. */
  searchKey(it: I): string;
}

interface ThemeBase<I extends BaseItem> {
  /** Identifiant, mémorisé dans `dep:sec`. */
  readonly id: string;
  readonly tab: string;
  readonly intro: string;
  readonly items: readonly I[];
  readonly modes: readonly Mode[];
  readonly kinds: Readonly<Record<string, QuestionKind<I>>>;
  readonly settings: readonly ThemeSetting[];
  readonly review: ReviewSpec<I>;
  /** Items retenus selon les options (outre-mer, grands fleuves…). */
  pool(opts: GameOptions): readonly I[];
  fiche(it: I): Fiche;
}

export interface GeoMapTheme<I extends GeoItem = GeoItem> extends ThemeBase<I> {
  readonly typology: 'geo-map';
  readonly layer: 'dep' | 'riv';
  /** Nom affiché quand l'élève clique sur un mauvais item. */
  pickedName(it: I): string;
  /** Texte affiché au survol de la carte en révision. */
  hoverLabel(it: I): string;
}

/** Union discriminée sur `typology` : une variante par typologie. */
export type Theme = GeoMapTheme;
export type Typology = Theme['typology'];
