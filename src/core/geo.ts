// Tracés des cartes, exposés à l'UI par core/ (sens des imports : ui → core → data).
import france from '../data/geo/france-deps.json';
import rivers from '../data/geo/rivers.json';
import type { Size } from './viewBox';

export const FRANCE_SIZE: Size = { w: france.w, h: france.h };
/** Tracé SVG de chaque département métropolitain, par numéro. */
export const DEP_PATHS: Readonly<Record<string, string>> = france.paths;
/** Tracé SVG de chaque cours d'eau, par clé. */
export const RIVER_PATHS: Readonly<Record<string, string>> = rivers;
/** Départements visés par le bouton « Paris ». */
export const PARIS_IDS = ['75', '92', '93', '94'] as const;
