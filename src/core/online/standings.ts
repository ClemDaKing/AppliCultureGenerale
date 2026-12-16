// Lignes d'un classement à afficher : la tête (déjà triée par le serveur), puis ma place si elle n'y est pas.
import type { LeaderEntry } from './leaderboard';
import type { Placement } from './services';

export interface StandingRow {
  readonly rank: number;
  readonly entry: LeaderEntry;
  /** Résultat du joueur connecté. */
  readonly mine: boolean;
  /** Ligne séparée de la tête du classement (ma place, plus bas). */
  readonly detached: boolean;
}

const tied = (a: LeaderEntry, b: LeaderEntry) => a.score === b.score && a.ms === b.ms;

/** Rangs de la tête : deux résultats identiques (points et durée) partagent le même rang. */
export function standings(top: readonly LeaderEntry[], mine: Placement | null): readonly StandingRow[] {
  const rows: StandingRow[] = [];
  top.forEach((entry, i) => {
    const prev = rows[i - 1];
    const rank = prev && tied(prev.entry, entry) ? prev.rank : i + 1;
    rows.push({ rank, entry, mine: entry.uid === mine?.entry.uid, detached: false });
  });
  if (mine && !top.some((e) => e.uid === mine.entry.uid)) {
    rows.push({ rank: mine.rank, entry: mine.entry, mine: true, detached: true });
  }
  return rows;
}
