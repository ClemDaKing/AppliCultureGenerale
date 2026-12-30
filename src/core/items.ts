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

/** État des États-Unis. */
export interface StateItem extends BaseItem {
  readonly kind: 'etat';
  /** Abréviation postale (« TX »), aussi identifiant et clé du tracé. */
  readonly code: string;
  readonly nom: string;
  /** Autres noms acceptés (nom anglais…). */
  readonly alt: readonly string[];
  readonly capitale: string;
  readonly capitaleAlt: readonly string[];
}

/** Os (ou groupe d'os) du squelette. */
export interface BoneItem extends BaseItem {
  readonly kind: 'os';
  readonly nom: string;
  readonly alt: readonly string[];
  /** Où il se trouve, en langage courant (« Os de la cuisse »). */
  readonly desc: string;
}

/** Ville d'une carte muette (identifiant = clé du point sur la carte). */
export interface CityItem extends BaseItem {
  readonly kind: 'ville';
  readonly nom: string;
  /** Autres noms acceptés (nom local : « München »…). */
  readonly alt: readonly string[];
  /** Région, Land, État… où se trouve la ville. */
  readonly region: string;
  /** Capitale du pays, ou capitale de sa région. */
  readonly statut?: 'capitale' | 'chef-lieu';
  readonly lat: number;
  readonly lon: number;
}

export type GeoItem = DepItem | RivItem | StateItem | BoneItem | CityItem;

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
  /** Précision affichée après la capitale (« statut contesté »), sans changer la réponse attendue. */
  readonly capitaleNote?: string;
  readonly monnaie: string;
  readonly monnaieAlt: readonly string[];
}

/** Œuvre (film, chanson) : identifiant = titre simplifié. */
export interface WorkItem extends BaseItem {
  readonly kind: 'oeuvre';
  readonly titre: string;
  /** Autres titres acceptés (titre original…). */
  readonly alt: readonly string[];
  /** Réalisateur ou interprète. */
  readonly auteur: string;
  readonly auteurAlt: readonly string[];
  /** Année de première sortie. */
  readonly annee: number;
  /** Pays (du film, de l'interprète) ; une coproduction en cite plusieurs, séparés par une virgule. */
  readonly pays: string;
  /** Rôles principaux d'un film (vide pour l'animation) ; absent pour une chanson ou un film sans rôle connu. */
  readonly acteurs?: readonly string[];
  /** Noms français de ces acteurs quand ils s'écrivent autrement dans la langue : acceptés en réponse. */
  readonly acteursAlt?: readonly string[];
  /** Récompenses majeures d'un film (Oscar du meilleur film, Palme d'or…). */
  readonly prix?: readonly string[];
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

/** Dirigeant d'une suite chronologique : président, chancelier, roi… (identifiant = rang en texte). */
export interface LeaderItem extends BaseItem {
  readonly kind: 'leader';
  /** Rang dans la suite, à partir de 1. */
  readonly rang: number;
  readonly nom: string;
  /** Nom court, écrit sur la frise. */
  readonly court: string;
  /** Entrée en fonction, date ISO. */
  readonly debut: string;
  /** Fin de fonction, date ISO ; `null` : mandat en cours. */
  readonly fin: string | null;
  /** Nombre de mandats (absent quand la notion n'a pas de sens, pour un roi par exemple). */
  readonly mandats?: number;
  readonly alt: readonly string[];
  /** Dynastie (rois), affichée sur la fiche et dans la révision. */
  readonly dynastie?: string;
  /** Distingue deux entrées du même nom (« 2e mandat » pour un mandat non consécutif). */
  readonly precision?: string;
  /** Autres années acceptées pour l'entrée en fonction (élection en fin d'année). */
  readonly anneeAlt: readonly string[];
}

/** Question-réponse rédigée (institutions…), avec ses mauvaises réponses choisies à la main. */
export interface QaItem extends BaseItem {
  readonly kind: 'qa';
  /** Domaine : une sorte de question et un jeu par domaine. */
  readonly domaine: string;
  readonly question: string;
  readonly reponse: string;
  /** Autres formulations acceptées en saisie. */
  readonly alt: readonly string[];
  /** Trois mauvaises réponses plausibles, de même nature que la bonne. */
  readonly faux: readonly string[];
  /** Pas de tolérance d'orthographe (nombres, durées, dates). */
  readonly exact?: boolean;
  /** Courte explication affichée sur la fiche. */
  readonly explication: string;
}
