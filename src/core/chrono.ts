// Dates et périodes pour les frises chronologiques. Aucune horloge : tout se déduit des données.
import type { TimeSpan } from './types';

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(iso: string): [number, number, number] {
  const m = ISO.exec(iso);
  if (!m) throw new Error(`Date invalide : ${iso}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** Année d'une date ISO. */
export function yearOf(iso: string): number {
  return parts(iso)[0];
}

/** Date ISO en années décimales (approximation au jour près, suffisante pour une frise). */
export function decimalYear(iso: string): number {
  const [y, m, d] = parts(iso);
  return y + (m - 1) / 12 + (d - 1) / 365;
}

/**
 * Période d'un mandat. Sans date de fin, le mandat est en cours :
 * il se termine au plus tard `maxYears` ans après son début.
 */
export function spanOf(debut: string, fin: string | null, maxYears: number): TimeSpan {
  const start = decimalYear(debut);
  return fin === null
    ? { start, end: start + maxYears, ongoing: true }
    : { start, end: decimalYear(fin), ongoing: false };
}

/** Années entièrement comprises dans la période (sans les années de passation). */
export function innerYears(span: TimeSpan): number[] {
  const out: number[] = [];
  for (let y = Math.floor(span.start) + 1; y < Math.floor(span.end); y++) out.push(y);
  return out;
}

/** « 1959 – 1969 », ou « depuis 2017 » pour une période en cours. */
export function periodLabel(debut: string, fin: string | null): string {
  return fin === null ? `depuis ${yearOf(debut)}` : `${yearOf(debut)} – ${yearOf(fin)}`;
}

/** Position relative (0 à 1) d'une année sur une frise. */
export function position(year: number, range: { readonly start: number; readonly end: number }): number {
  return (year - range.start) / (range.end - range.start);
}
