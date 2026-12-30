// Révision : lignes du tableau et filtre de recherche.
import type { Locale } from './i18n/locale';
import { canonFor } from './normalize';
import { ficheOf } from './question';
import { itemOf } from './queue';
import type { AnyTheme, Fiche, ReviewCell } from './types';

export interface ReviewRow {
  readonly id: string;
  readonly cells: readonly ReviewCell[];
  /** Texte de recherche normalisé. */
  readonly key: string;
}

export function reviewRows(theme: AnyTheme): ReviewRow[] {
  return theme.items.map((it) => ({ id: it.id, cells: theme.review.cells(it), key: theme.review.searchKey(it) }));
}

/** Fiche affichée en révision pour l'item sélectionné, ou `null` si le thème la masque. */
export function reviewFiche(theme: AnyTheme, itemId: string): Fiche | null {
  return theme.review.hideFiche ? null : ficheOf(theme, itemId);
}

/** Remarque sous la fiche d'un item en révision, ou `null`. */
export function reviewNote(theme: AnyTheme, itemId: string): string | null {
  return theme.review.note?.(itemOf(theme, itemId)) ?? null;
}

/** Une ligne est visible si la recherche normalisée est vide ou contenue dans sa clé. */
export function matchesSearch(row: ReviewRow, query: string, locale: Locale = 'fr'): boolean {
  const q = canonFor(locale)(query);
  return !q || row.key.includes(q);
}
