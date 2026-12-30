import { describe, expect, it } from 'vitest';
import { inBatches } from './batches';

describe('inBatches', () => {
  it('coupe dans l’ordre, sans perte ni lot vide', () => {
    expect(inBatches([], 2)).toEqual([]);
    expect(inBatches([1, 2], 2)).toEqual([[1, 2]]);
    expect(inBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('refuse une taille invalide', () => {
    for (const size of [0, -1, 1.5]) expect(() => inBatches([1], size)).toThrow();
  });
});
