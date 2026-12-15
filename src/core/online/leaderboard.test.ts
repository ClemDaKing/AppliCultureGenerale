import { describe, expect, it } from 'vitest';
import { compareEntries, formatDuration, improves, minDurationMs, rankLabel, rankOf, type LeaderEntry } from './leaderboard';

const e = (uid: string, score: number, ms: number, at = 0): LeaderEntry => ({ uid, pseudo: uid, score, n: 20, ms, at });

describe('classement', () => {
  it('trie par score, puis par durée, puis par ancienneté', () => {
    const list = [e('a', 15, 60000), e('b', 18, 90000), e('c', 18, 70000), e('d', 15, 60000, -1)];
    expect([...list].sort(compareEntries).map((x) => x.uid)).toEqual(['c', 'b', 'd', 'a']);
  });

  it('un résultat remplace le précédent s’il a plus de points, ou autant plus vite', () => {
    expect(improves(null, { score: 0, ms: 1 })).toBe(true);
    expect(improves({ score: 10, ms: 5000 }, { score: 11, ms: 9000 })).toBe(true);
    expect(improves({ score: 10, ms: 5000 }, { score: 10, ms: 4000 })).toBe(true);
    expect(improves({ score: 10, ms: 5000 }, { score: 10, ms: 5000 })).toBe(false);
    expect(improves({ score: 10, ms: 5000 }, { score: 9, ms: 1000 })).toBe(false);
  });

  it('rang : 1 + les résultats strictement meilleurs (ex æquo au même rang)', () => {
    const list = [e('a', 20, 50000), e('b', 18, 40000), e('c', 18, 60000)];
    expect(rankOf(list, { score: 20, ms: 50000 })).toBe(1);
    expect(rankOf(list, { score: 18, ms: 60000 })).toBe(3);
    expect(rankOf(list, { score: 18, ms: 50000 })).toBe(3);
    expect(rankOf(list, { score: 19, ms: 99000 })).toBe(2);
    expect(rankOf([], { score: 0, ms: 0 })).toBe(1);
  });

  it('durée minimale : 1 s par question', () => {
    expect(minDurationMs(10)).toBe(10000);
  });

  it('formatDuration', () => {
    expect(formatDuration(42480)).toBe('42,5 s');
    expect(formatDuration(9000)).toBe('9,0 s');
    expect(formatDuration(59960)).toBe('1 min 00 s');
    expect(formatDuration(187000)).toBe('3 min 07 s');
  });

  it('rankLabel', () => {
    expect(rankLabel(1)).toBe('1er');
    expect(rankLabel(2)).toBe('2e');
  });
});
