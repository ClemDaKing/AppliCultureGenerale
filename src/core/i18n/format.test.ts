import { describe, expect, it } from 'vitest';
import { acceptedNames, translated } from './data';
import { formatsFor } from './format';
import { LOCALES } from './locale';

describe('formats par langue', () => {
  it('écrit les durées avec la virgule, ou le point en anglais', () => {
    expect(LOCALES.map((l) => formatsFor(l).duration(42_480))).toEqual(['42,5 s', '42.5 s', '42,5 s', '42,5 s', '42,5 s']);
    expect(formatsFor('en').duration(187_000)).toBe('3 min 07 s');
  });

  it('écrit les rangs', () => {
    expect([1, 2, 11].map(formatsFor('fr').rank)).toEqual(['1er', '2e', '11e']);
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(formatsFor('en').rank))
      .toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']);
    expect((['es', 'de', 'it'] as const).map((l) => formatsFor(l).rank(2))).toEqual(['2.º', '2.', '2º']);
  });

  it('met zéro au singulier en français, au pluriel ailleurs', () => {
    const forms = (l: (typeof LOCALES)[number]) => [0, 1, 2].map((n) => formatsFor(l).plural(n, 'one', 'many'));
    expect(forms('fr')).toEqual(['one', 'one', 'many']);
    for (const l of ['en', 'es', 'de', 'it'] as const) expect(forms(l)).toEqual(['many', 'one', 'many']);
  });
});

describe('noms traduits', () => {
  it('réunit les noms acceptés sans doublon', () => {
    expect(acceptedNames('en', 'Germany', ['Deutschland', 'the Germany'], ['Allemagne', 'DEUTSCHLAND'])).toEqual(['Deutschland', 'Allemagne']);
    expect(acceptedNames('en', 'Peru', undefined, ['Pérou', 'Péru'])).toEqual(['Pérou']);
  });

  it('refuse une traduction manquante', () => {
    expect(() => translated({ a: 1 }, 'b', 'essai')).toThrow(/manquante.*b/);
  });
});
