// Interfaces propres à chaque typologie de thème (variantes de l'union `Theme`).
import type { MapShortcut, MapSpec } from './geo';
import type { BaseItem, CountryItem, ElementItem, GeoItem, LeaderItem } from './items';
import type { Subject, ThemeBase } from './types';

/** Ce que l'on clique : des zones (départements, États), des lignes (cours d'eau) ou des points (villes) sur fond de zones. */
export type GeoLayer =
  | { readonly kind: 'area' }
  | { readonly kind: 'point' }
  | {
      readonly kind: 'line';
      /** Ordre de tracé : les premières lignes sont dessous. */
      readonly order: readonly string[];
      /** Lignes tracées plus épaisses (grands fleuves). */
      readonly big: ReadonlySet<string>;
      /** Lignes dessinées sur la mini-carte de l'accueil. */
      readonly mini: readonly string[];
    };

export interface GeoMapTheme<I extends GeoItem = GeoItem> extends ThemeBase<I> {
  readonly typology: 'geo-map';
  readonly map: MapSpec;
  readonly layer: GeoLayer;
  /** Description de la carte pour les lecteurs d'écran. */
  readonly mapLabel: string;
  /** Bouton de zoom supplémentaire (« Paris »). */
  readonly shortcut?: MapShortcut;
  /** Mention de la source des tracés, sous la carte. */
  readonly credit?: string;
  /** Texte affiché au survol de la carte en révision. */
  hoverLabel(it: I): string;
  /** Repère affiché devant le nom d'un item cliqué par erreur (plaque…). */
  pickedTag?(it: I): Subject;
}

/** Identification visuelle (drapeaux…) : l'item se reconnaît à son image. */
export interface VisualIdentTheme<I extends CountryItem = CountryItem> extends ThemeBase<I> {
  readonly typology: 'visual-ident';
}

/** Position d'une case dans une grille, à partir de 1. */
export interface MatrixCell {
  readonly row: number;
  readonly col: number;
}

/** Grille structurée (tableau périodique) : chaque item a sa case. */
export interface StructuredMatrixTheme<I extends ElementItem = ElementItem> extends ThemeBase<I> {
  readonly typology: 'structured-matrix';
  readonly size: { readonly rows: number; readonly cols: number };
  /** Cases de renvoi sans item (« 57-71 »…). */
  readonly markers: readonly (MatrixCell & { readonly label: string })[];
  cellOf(it: I): MatrixCell;
  /** Texte de la case : symbole. */
  cellLabel(it: I): string;
  hoverLabel(it: I): string;
}

/** Période d'un item sur une frise, en années décimales. */
export interface TimeSpan {
  readonly start: number;
  readonly end: number;
  /** Période en cours : `end` est sa fin prévue. */
  readonly ongoing: boolean;
}

/** Frise chronologique : chaque item occupe une période. */
export interface ChronologyTimelineTheme<I extends LeaderItem = LeaderItem> extends ThemeBase<I> {
  readonly typology: 'chronology-timeline';
  readonly range: { readonly start: number; readonly end: number };
  /** Années graduées sous la frise. */
  readonly ticks: readonly number[];
  spanOf(it: I): TimeSpan;
  /** Texte écrit sur la frise. */
  barLabel(it: I): string;
  hoverLabel(it: I): string;
}

/** Attribut d'un item, affiché sur sa fiche. */
export interface AttributeField<I> {
  readonly label: string;
  value(it: I): string;
}

/** Questions attribut → attribut, sans visuel (culture générale). */
export interface AttributeQuizTheme<I extends BaseItem = BaseItem> extends ThemeBase<I> {
  readonly typology: 'attribute-quiz';
  /** Titre de la fiche d'un item. */
  heading(it: I): string;
  /** Attributs de la fiche, dans l'ordre. */
  readonly fields: readonly AttributeField<I>[];
}
