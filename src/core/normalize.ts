// Comparaison des réponses tapées, à l'identique du prototype.

/**
 * Forme canonique : sans accents, minuscules, sans article initial
 * (le / la / les / l'), sans ponctuation ni espaces, sans zéros de tête.
 */
export function canon(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/^(les|le|la|l)['’ ]\s*/, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/^0+(?=.)/, '');
}

/** Distance de Levenshtein. */
export function lev(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min((prev[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + cost);
    }
    prev = row;
  }
  return prev[b.length] ?? 0;
}

/** `almost` compte comme juste, avec un avertissement d'orthographe. */
export type Verdict = 'ok' | 'almost' | 'bad';

/**
 * Juge une saisie. Renvoie `null` si la saisie est vide une fois normalisée.
 * Sans `exact`, une faute (distance ≤ 1) est tolérée sur les réponses d'au moins 5 caractères.
 */
export function judge(input: string, accepted: readonly string[], exact = false): Verdict | null {
  const got = canon(input);
  if (!got) return null;
  const acc = accepted.map(canon);
  if (acc.includes(got)) return 'ok';
  if (!exact && acc.some((a) => a.length >= 5 && lev(a, got) <= 1)) return 'almost';
  return 'bad';
}

/** Première lettre en majuscule. */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
