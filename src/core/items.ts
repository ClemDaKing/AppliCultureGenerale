// Items interrogeables, par thème. Aucune dépendance au DOM ni à React.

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

export type Continent = 'Afrique' | 'Amérique du Nord' | 'Amérique du Sud' | 'Asie' | 'Europe' | 'Océanie';

/** Pays (identifiant = code ISO 3166-1 alpha-2 en minuscules, qui nomme aussi son drapeau). */
export interface CountryItem extends BaseItem {
  readonly kind: 'country';
  readonly code: string;
  readonly nom: string;
  readonly continent: Continent;
  readonly capitale: string;
  /** Autres noms acceptés en saisie. */
  readonly alt: readonly string[];
  readonly capitaleAlt: readonly string[];
}

/** Famille chimique (identifiant ; le libellé français est donné par le thème). */
export type Famille =
  | 'alcalin' | 'alcalino-terreux' | 'transition' | 'lanthanide' | 'actinide'
  | 'metal-pauvre' | 'metalloide' | 'non-metal' | 'halogene' | 'gaz-noble';

/** Élément chimique (identifiant = numéro atomique en texte). */
export interface ElementItem extends BaseItem {
  readonly kind: 'element';
  /** Numéro atomique. */
  readonly z: number;
  readonly symbole: string;
  readonly nom: string;
  readonly famille: Famille;
  /** Autres noms acceptés en saisie. */
  readonly alt: readonly string[];
}
