// Tracés des cartes, exposés à l'UI par core/ (sens des imports : ui → core → data).
// Les tracés sont chargés à la demande, carte par carte, seulement quand une carte s'affiche.
import type { Size } from './viewBox';

export type MapId = 'france' | 'usa' | 'corps';

/** Une carte : son repère et son bouton « vue entière ». */
export interface MapSpec {
  readonly id: MapId;
  /** Taille du repère des tracés (vérifiée contre les données par les tests). */
  readonly size: Size;
  /** Bouton qui revient à la carte entière. */
  readonly whole: { readonly label: string; readonly aria: string };
  /** Habillage : carte (terre sur mer) ou planche (dessin cerné sur fond uni). */
  readonly look: 'map' | 'planche';
}

/** Raccourci de zoom propre à un thème (« Paris »…). */
export interface MapShortcut {
  readonly label: string;
  readonly aria: string;
  readonly ids: readonly string[];
}

export const FRANCE_MAP: MapSpec = {
  id: 'france',
  size: { w: 1000, h: 963 },
  whole: { label: 'France', aria: 'Voir toute la France' },
  look: 'map',
};

export const USA_MAP: MapSpec = {
  id: 'usa',
  size: { w: 1000, h: 569 },
  whole: { label: 'États-Unis', aria: 'Voir tous les États-Unis' },
  look: 'map',
};

export const BODY_MAP: MapSpec = {
  id: 'corps',
  size: { w: 1000, h: 1932 },
  whole: { label: 'Squelette', aria: 'Voir tout le squelette' },
  look: 'planche',
};

/** Départements visés par le bouton « Paris ». */
export const PARIS_IDS = ['75', '92', '93', '94'] as const;

export interface GeoTraces {
  /** Tracé SVG de chaque zone (département, État…), par identifiant. */
  readonly areas: Readonly<Record<string, string>>;
  /** Tracé SVG de chaque ligne (cours d'eau), par clé. */
  readonly lines: Readonly<Record<string, string>>;
  /** Décor non cliquable, tracé sous les zones (cartilages du squelette). */
  readonly decor: string;
}

const LOADERS: Readonly<Record<MapId, () => Promise<GeoTraces>>> = {
  france: () =>
    Promise.all([import('../data/geo/france-deps.json'), import('../data/geo/rivers.json')]).then(
      ([france, rivers]) => ({ areas: france.default.paths, lines: rivers.default, decor: '' }),
    ),
  usa: () =>
    Promise.all([import('../data/geo/us-states.json'), import('../data/geo/us-rivers.json')]).then(
      ([usa, rivers]) => ({ areas: usa.default.paths, lines: rivers.default, decor: '' }),
    ),
  corps: () =>
    import('../data/geo/squelette.json').then((body) => ({ areas: body.default.paths, lines: {}, decor: body.default.decor })),
};

const pending = new Map<MapId, Promise<GeoTraces>>();

/** Charge les tracés d'une carte une seule fois ; renvoie toujours la même promesse (nouvel essai après un échec). */
export function loadGeo(map: MapId): Promise<GeoTraces> {
  let p = pending.get(map);
  if (!p) {
    p = LOADERS[map]().catch((error: unknown) => {
      pending.delete(map);
      throw error;
    });
    pending.set(map, p);
  }
  return p;
}
