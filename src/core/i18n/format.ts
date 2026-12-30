// Nombres, durées, rangs et pluriels de chaque langue.
import { assertNever } from '../assertNever';
import type { Locale } from './locale';

export interface Formats {
  /** « 42,5 s », « 3 min 07 s ». */
  duration(ms: number): string;
  /** « 1er », « 2e ». */
  rank(n: number): string;
  /** Forme au singulier ou au pluriel : en français, 0 est au singulier. */
  plural<T>(n: number, one: T, many: T): T;
}

function rankIn(locale: Locale, n: number): string {
  switch (locale) {
    case 'fr':
      return n === 1 ? '1er' : `${n}e`;
    case 'en': {
      const teen = n % 100 >= 11 && n % 100 <= 13;
      return `${n}${teen ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
    }
    case 'es':
      return `${n}.º`;
    case 'de':
      return `${n}.`;
    case 'it':
      return `${n}º`;
    default:
      return assertNever(locale);
  }
}

export function formatsFor(locale: Locale): Formats {
  const point = locale === 'en' ? '.' : ',';
  return {
    duration: (ms) => {
      const tenths = Math.round(ms / 100);
      if (tenths < 600) return `${Math.floor(tenths / 10)}${point}${tenths % 10} s`;
      const s = Math.round(ms / 1000);
      return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
    },
    rank: (n) => rankIn(locale, n),
    plural: (n, one, many) => (n === 1 || (locale === 'fr' && n === 0) ? one : many),
  };
}
