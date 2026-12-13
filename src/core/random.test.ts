import { describe, expect, it } from 'vitest';
import { pick, randomInt, seededRng, shuffle } from './random';

describe('seededRng', () => {
  it('donne la même suite pour la même graine', () => {
    const a = seededRng(42);
    const b = seededRng(42);
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });

  it('reste dans [0, 1[', () => {
    const rng = seededRng(7);
    for (let i = 0; i < 1000; i++) {
      const x = rng();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('randomInt et pick', () => {
  it('randomInt reste dans [0, n[', () => {
    const rng = seededRng(1);
    for (let i = 0; i < 500; i++) {
      const k = randomInt(rng, 4);
      expect(k).toBeGreaterThanOrEqual(0);
      expect(k).toBeLessThan(4);
    }
  });

  it('pick suit le hasard injecté', () => {
    expect(pick(() => 0, ['a', 'b', 'c'])).toBe('a');
    expect(pick(() => 0.99, ['a', 'b', 'c'])).toBe('c');
  });

  it('pick refuse une liste vide', () => {
    expect(() => pick(() => 0, [])).toThrow();
  });
});

describe('shuffle', () => {
  it('garde les mêmes éléments et ne modifie pas l’original', () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(seededRng(3), src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...out].sort((a, b) => a - b)).toEqual(src);
  });

  it('est déterministe avec une graine', () => {
    const src = ['a', 'b', 'c', 'd', 'e'];
    expect(shuffle(seededRng(9), src)).toEqual(shuffle(seededRng(9), src));
  });

  it('applique Fisher-Yates : avec un hasard à 0, chaque élément est échangé avec le premier', () => {
    expect(shuffle(() => 0, [1, 2, 3, 4])).toEqual([2, 3, 4, 1]);
  });
});
