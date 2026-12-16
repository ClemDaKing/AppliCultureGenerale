import { describe, expect, it } from 'vitest';
import type { LeaderEntry } from './leaderboard';
import { standings } from './standings';

const e = (uid: string, score: number, ms: number): LeaderEntry => ({ uid, pseudo: uid, score, n: 10, ms, at: 0 });

describe('standings', () => {
  it('numérote la tête dans l’ordre reçu', () => {
    const rows = standings([e('a', 10, 5000), e('b', 9, 4000), e('c', 9, 6000)], null);
    expect(rows.map((r) => [r.entry.uid, r.rank])).toEqual([['a', 1], ['b', 2], ['c', 3]]);
    expect(rows.every((r) => !r.mine && !r.detached)).toBe(true);
  });

  it('donne le même rang aux résultats identiques', () => {
    const rows = standings([e('a', 10, 5000), e('b', 10, 5000), e('c', 9, 1000)], null);
    expect(rows.map((r) => r.rank)).toEqual([1, 1, 3]);
  });

  it('marque mon résultat quand il est dans la tête', () => {
    const rows = standings([e('a', 10, 5000), e('b', 9, 4000)], { entry: e('b', 9, 4000), rank: 2 });
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ mine: true, detached: false, rank: 2 });
  });

  it('ajoute ma place à part quand elle est plus bas', () => {
    const rows = standings([e('a', 10, 5000)], { entry: e('z', 2, 9000), rank: 37 });
    expect(rows[1]).toMatchObject({ rank: 37, mine: true, detached: true });
  });

  it('classement vide sans résultat à moi', () => {
    expect(standings([], null)).toEqual([]);
  });
});
