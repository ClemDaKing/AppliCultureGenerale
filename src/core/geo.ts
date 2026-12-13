// Tracés des cartes, exposés à l'UI par core/ (sens des imports : ui → core → data).
// Les tracés pèsent environ 240 Ko : ils sont chargés à la demande, seulement quand une carte s'affiche.
import type { Size } from './viewBox';

/** Taille du repère des tracés (vérifiée contre les données par les tests). */
export const FRANCE_SIZE: Size = { w: 1000, h: 963 };
/** Départements visés par le bouton « Paris ». */
export const PARIS_IDS = ['75', '92', '93', '94'] as const;

export interface GeoTraces {
  /** Tracé SVG de chaque département métropolitain, par numéro. */
  readonly deps: Readonly<Record<string, string>>;
  /** Tracé SVG de chaque cours d'eau, par clé. */
  readonly rivers: Readonly<Record<string, string>>;
}

let pending: Promise<GeoTraces> | null = null;

/** Charge les tracés une seule fois ; renvoie toujours la même promesse (nouvel essai après un échec). */
export function loadGeo(): Promise<GeoTraces> {
  pending ??= Promise.all([import('../data/geo/france-deps.json'), import('../data/geo/rivers.json')]).then(
    ([france, rivers]) => ({ deps: france.default.paths, rivers: rivers.default }),
    (error: unknown) => {
      pending = null;
      throw error;
    },
  );
  return pending;
}
