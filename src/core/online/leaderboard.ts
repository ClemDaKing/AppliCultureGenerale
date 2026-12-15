// Ordre des classements et limites contrôlées par le serveur.

/** Une ligne de classement, telle que le serveur la garde. */
export interface LeaderEntry {
  readonly uid: string;
  readonly pseudo: string;
  readonly score: number;
  readonly n: number;
  /** Durée de la partie en millisecondes, mesurée par le serveur. */
  readonly ms: number;
  /** Date du résultat (millisecondes depuis 1970). */
  readonly at: number;
}

/** Durée minimale d'une partie, par question : en dessous, le serveur refuse le score. */
export const MIN_MS_PER_QUESTION = 1500;
/** Délai minimal entre deux départs de partie classée. */
export const MIN_START_INTERVAL_MS = 5000;
/** Nombre de lignes affichées en tête de classement. */
export const TOP_SIZE = 20;

export function minDurationMs(n: number): number {
  return n * MIN_MS_PER_QUESTION;
}

type Result = Pick<LeaderEntry, 'score' | 'ms'>;

/** Le meilleur score d'abord ; à score égal, le plus rapide ; puis le plus ancien. */
export function compareEntries(a: LeaderEntry, b: LeaderEntry): number {
  return b.score - a.score || a.ms - b.ms || a.at - b.at;
}

/** Un nouveau résultat remplace l'ancien s'il a plus de points, ou autant en moins de temps. */
export function improves(prev: Result | null, next: Result): boolean {
  if (!prev) return true;
  return next.score > prev.score || (next.score === prev.score && next.ms < prev.ms);
}

/** Rang d'un résultat : 1 + le nombre de résultats strictement meilleurs. */
export function rankOf(entries: readonly Result[], mine: Result): number {
  return 1 + entries.filter((e) => e.score > mine.score || (e.score === mine.score && e.ms < mine.ms)).length;
}

/** Durée lisible : « 42,5 s », « 3 min 07 s ». */
export function formatDuration(ms: number): string {
  const tenths = Math.round(ms / 100);
  if (tenths < 600) return `${Math.floor(tenths / 10)},${tenths % 10} s`;
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
}
