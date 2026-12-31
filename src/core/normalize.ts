// Comparaison des réponses tapées. En français, à l'identique du prototype.
import type { Locale } from './i18n/locale';

/** Article initial, ignoré dans une réponse. */
const ARTICLES: Readonly<Record<Locale, RegExp>> = {
  fr: /^(les|le|la|l)['’ ]\s*/,
  en: /^(the|an|a) \s*/,
  es: /^(los|las|el|la) \s*/,
  de: /^(der|die|das|den|dem) \s*/,
  it: /^((gli|il|lo|la|le|i) |l['’])\s*/,
};

/** « & » vaut le mot de liaison : « Bonnie & Clyde ». En français, il est supprimé comme dans le prototype. */
const AND: Readonly<Record<Locale, string>> = { fr: '', en: 'and', es: 'y', de: 'und', it: 'e' };

/** Lettres qui ne se décomposent pas en « lettre + accent ». En français, elles sont supprimées comme dans le prototype. */
const LETTERS: Readonly<Record<string, string>> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd', ı: 'i' };

/**
 * Forme canonique : sans accents, minuscules, sans article initial
 * (le / la / les / l'), sans ponctuation ni espaces, sans zéros de tête.
 */
export function canon(s: string): string {
  return normalized(s, 'fr');
}

/** `canon` pour une langue donnée, à passer telle quelle à `map`. */
export function canonFor(locale: Locale): (s: string) => string {
  return (s) => normalized(s, locale);
}

function normalized(s: string, locale: Locale): string {
  const plain = s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(ARTICLES[locale], '');
  const letters = locale === 'fr' ? plain : plain.replace(/[ßæœøłđı]/g, (c) => LETTERS[c] ?? c).replace(/&/g, AND[locale]);
  // Sans clavier allemand, ä, ö et ü s'écrivent ae, oe et ue : « Koeln » vaut « Köln ».
  const simple = locale === 'de' ? letters.replace(/([aou])e/g, '$1') : letters;
  return simple.replace(/[^a-z0-9]/g, '').replace(/^0+(?=.)/, '');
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

/** Faute de frappe tolérée entre deux formes canoniques : une seule lettre, dès 5 caractères attendus. */
export const isClose = (expected: string, got: string): boolean => expected.length >= 5 && lev(expected, got) <= 1;

/** `almost` compte comme juste, avec un avertissement d'orthographe. */
export type Verdict = 'ok' | 'almost' | 'bad';

/**
 * Juge une saisie. Renvoie `null` si la saisie est vide une fois normalisée.
 * Sans `exact`, une faute (distance ≤ 1) est tolérée sur les réponses d'au moins 5 caractères.
 */
export function judge(input: string, accepted: readonly string[], exact = false, locale: Locale = 'fr'): Verdict | null {
  const canonical = canonFor(locale);
  const got = canonical(input);
  if (!got) return null;
  const acc = accepted.map(canonical);
  if (acc.includes(got)) return 'ok';
  if (!exact && acc.some((a) => isClose(a, got))) return 'almost';
  return 'bad';
}

/** Première lettre en majuscule. */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
