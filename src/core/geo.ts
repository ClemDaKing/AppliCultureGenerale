// Tracés des cartes, exposés à l'UI par core/ (sens des imports : ui → core → data).
// Les tracés sont chargés à la demande, carte par carte, seulement quand une carte s'affiche.
import type { Size } from './viewBox';

export type MapId = 'france' | 'usa' | 'corps' | CityMapId;

/** Cartes muettes des villes, une par pays. */
export type CityMapId = 'villes-fr' | 'villes-es' | 'villes-de' | 'villes-it' | 'villes-uk' | 'villes-us';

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

const cityMap = (id: CityMapId, h: number, label: string, aria: string): MapSpec => ({
  id, size: { w: 1000, h }, whole: { label, aria }, look: 'map',
});

export const CITY_MAPS: Readonly<Record<CityMapId, MapSpec>> = {
  'villes-fr': cityMap('villes-fr', 870, 'France', 'Voir toute la France'),
  'villes-es': cityMap('villes-es', 893, 'Espagne', 'Voir toute l\'Espagne'),
  'villes-de': cityMap('villes-de', 1272, 'Allemagne', 'Voir toute l\'Allemagne'),
  'villes-it': cityMap('villes-it', 1114, 'Italie', 'Voir toute l\'Italie'),
  'villes-uk': cityMap('villes-uk', 1187, 'Royaume-Uni', 'Voir tout le Royaume-Uni'),
  'villes-us': { ...USA_MAP, id: 'villes-us' },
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
  /** Position de chaque point (ville), par identifiant. */
  readonly points: Readonly<Record<string, Point>>;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

const NO_POINTS: Readonly<Record<string, Point>> = {};

/** Points du JSON (`[x, y]`) en objets ; un point mal formé est ignoré. */
function toPoints(raw: Readonly<Record<string, readonly number[]>>): Readonly<Record<string, Point>> {
  const out: Record<string, Point> = {};
  for (const [id, [x, y]] of Object.entries(raw)) if (x !== undefined && y !== undefined) out[id] = { x, y };
  return out;
}

type CityFile = { readonly default: { readonly paths: Readonly<Record<string, string>>; readonly points: Readonly<Record<string, readonly number[]>> } };

const cityTraces = (file: Promise<CityFile>) =>
  file.then((j): GeoTraces => ({ areas: j.default.paths, lines: {}, decor: '', points: toPoints(j.default.points) }));

const LOADERS: Readonly<Record<MapId, () => Promise<GeoTraces>>> = {
  france: () =>
    Promise.all([import('../data/geo/france-deps.json'), import('../data/geo/rivers.json')]).then(
      ([france, rivers]) => ({ areas: france.default.paths, lines: rivers.default, decor: '', points: NO_POINTS }),
    ),
  usa: () =>
    Promise.all([import('../data/geo/us-states.json'), import('../data/geo/us-rivers.json')]).then(
      ([usa, rivers]) => ({ areas: usa.default.paths, lines: rivers.default, decor: '', points: NO_POINTS }),
    ),
  corps: () =>
    import('../data/geo/squelette.json').then((body) => ({ areas: body.default.paths, lines: {}, decor: body.default.decor, points: NO_POINTS })),
  'villes-fr': () => cityTraces(import('../data/geo/villes-fr.json')),
  'villes-es': () => cityTraces(import('../data/geo/villes-es.json')),
  'villes-de': () => cityTraces(import('../data/geo/villes-de.json')),
  'villes-it': () => cityTraces(import('../data/geo/villes-it.json')),
  'villes-uk': () => cityTraces(import('../data/geo/villes-uk.json')),
  'villes-us': () =>
    Promise.all([import('../data/geo/us-states.json'), import('../data/geo/villes-us.json')]).then(
      ([usa, cities]): GeoTraces => ({ areas: usa.default.paths, lines: {}, decor: '', points: toPoints(cities.default.points) }),
    ),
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
