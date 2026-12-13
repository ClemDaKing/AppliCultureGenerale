// Position des éléments dans le tableau périodique (18 colonnes).
// Lignes 1 à 7 : périodes ; ligne 8 : vide ; lignes 9 et 10 : lanthanides et actinides.
import type { MatrixCell } from './types';

export const PERIODIC_SIZE = { rows: 10, cols: 18 } as const;

/** Cases de renvoi vers les lignes des lanthanides et des actinides. */
export const PERIODIC_MARKERS = [
  { row: 6, col: 3, label: '57-71' },
  { row: 7, col: 3, label: '89-103' },
] as const;

/** Premier numéro atomique de chaque période. */
const PERIOD_START = [1, 3, 11, 19, 37, 55, 87, 119] as const;

function periodOf(z: number): number {
  const p = PERIOD_START.findIndex((start) => z < start);
  if (p <= 0) throw new Error(`Numéro atomique hors tableau : ${z}`);
  return p;
}

/** Groupe (colonne de 1 à 18) d'un élément hors lanthanides et actinides. */
function groupOf(z: number, period: number): number {
  const k = z - (PERIOD_START[period - 1] ?? 0); // rang dans la période, à partir de 0
  if (period === 1) return k === 0 ? 1 : 18;
  if (period <= 3) return k < 2 ? k + 1 : k + 11;
  if (period <= 5) return k + 1;
  // Périodes 6 et 7 : 2 éléments, puis le bloc f (sorti du tableau), puis les groupes 4 à 18.
  return k < 2 ? k + 1 : k - 14 + 1;
}

/** Lanthanides (57-71) et actinides (89-103), placés sur les lignes 9 et 10. */
export function isFBlock(z: number): boolean {
  return (z >= 57 && z <= 71) || (z >= 89 && z <= 103);
}

export function periodicCell(z: number): MatrixCell {
  if (z >= 57 && z <= 71) return { row: 9, col: 3 + (z - 57) };
  if (z >= 89 && z <= 103) return { row: 10, col: 3 + (z - 89) };
  const period = periodOf(z);
  return { row: period, col: groupOf(z, period) };
}
