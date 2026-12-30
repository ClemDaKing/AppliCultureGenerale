import { describe, expect, it } from 'vitest';
import {
  beats, bestKey, loadBest, loadSection, memoryStorage, recordResult, saveBestIfBetter, saveSection, SECTION_KEY,
  type StorageAdapter,
} from './records';

describe('clés du prototype', () => {
  it('garde dep:best:<mode> et dep:sec', () => {
    expect(bestKey('carte')).toBe('dep:best:carte');
    expect(SECTION_KEY).toBe('dep:sec');
  });
});

describe('loadBest', () => {
  it('relit un record écrit par le prototype', () => {
    const st = memoryStorage({ 'dep:best:carte': '{"score":8,"n":10}' });
    expect(loadBest(st, 'carte')).toEqual({ score: 8, n: 10 });
  });

  it('renvoie null si absent, invalide ou mal formé', () => {
    const st = memoryStorage({ 'dep:best:a': '{oups', 'dep:best:b': '"texte"', 'dep:best:c': '{"score":1,"n":0}' });
    expect(loadBest(st, 'x')).toBeNull();
    expect(loadBest(st, 'a')).toBeNull();
    expect(loadBest(st, 'b')).toBeNull();
    expect(loadBest(st, 'c')).toBeNull();
  });

  it('renvoie null si le stockage lève une erreur', () => {
    const broken: StorageAdapter = {
      getItem: () => { throw new Error('interdit'); },
      setItem: () => { throw new Error('interdit'); },
    };
    expect(loadBest(broken, 'carte')).toBeNull();
    expect(saveBestIfBetter(broken, 'carte', 1, 1)).toBe(true);
  });
});

describe('beats', () => {
  it('bat toujours un record absent', () => {
    expect(beats(null, 0, 10)).toBe(true);
  });

  it('bat si le pourcentage est meilleur', () => {
    expect(beats({ score: 7, n: 10 }, 8, 10)).toBe(true);
    expect(beats({ score: 9, n: 10 }, 17, 20)).toBe(false);
  });

  it('à pourcentage égal, bat seulement avec plus de questions', () => {
    expect(beats({ score: 5, n: 10 }, 10, 20)).toBe(true);
    expect(beats({ score: 10, n: 20 }, 5, 10)).toBe(false);
    expect(beats({ score: 5, n: 10 }, 5, 10)).toBe(false);
  });
});

describe('saveBestIfBetter', () => {
  it('écrit au format du prototype et ne remplace que par mieux', () => {
    const st = memoryStorage();
    expect(saveBestIfBetter(st, 'nom2num', 6, 10)).toBe(true);
    expect(st.data.get('dep:best:nom2num')).toBe('{"score":6,"n":10}');
    expect(saveBestIfBetter(st, 'nom2num', 5, 10)).toBe(false);
    expect(loadBest(st, 'nom2num')).toEqual({ score: 6, n: 10 });
    expect(saveBestIfBetter(st, 'nom2num', 12, 20)).toBe(true);
    expect(loadBest(st, 'nom2num')).toEqual({ score: 12, n: 20 });
  });
});

describe('recordResult', () => {
  it('distingue le premier record, le record battu et le record conservé', () => {
    const st = memoryStorage();
    expect(recordResult(st, 'carte', 6, 10)).toEqual({ kind: 'first', best: { score: 6, n: 10 } });
    expect(recordResult(st, 'carte', 5, 10)).toEqual({ kind: 'kept', best: { score: 6, n: 10 } });
    expect(recordResult(st, 'carte', 6, 10)).toEqual({ kind: 'kept', best: { score: 6, n: 10 } });
    expect(recordResult(st, 'carte', 12, 20)).toEqual({ kind: 'beaten', best: { score: 12, n: 20 }, previous: { score: 6, n: 10 } });
    expect(loadBest(st, 'carte')).toEqual({ score: 12, n: 20 });
  });

  it('ne dit rien et n’écrit rien pour une partie sans question', () => {
    const st = memoryStorage();
    expect(recordResult(st, 'carte', 0, 0)).toBeNull();
    expect(st.data.size).toBe(0);
  });
});

describe('onglet mémorisé', () => {
  it('relit la valeur JSON du prototype', () => {
    expect(loadSection(memoryStorage({ 'dep:sec': '"riv"' }), ['dep', 'riv'])).toBe('riv');
  });

  it('revient au premier onglet si la valeur est inconnue ou absente', () => {
    expect(loadSection(memoryStorage({ 'dep:sec': '"zzz"' }), ['dep', 'riv'])).toBe('dep');
    expect(loadSection(memoryStorage(), ['dep', 'riv'])).toBe('dep');
  });

  it('écrit en JSON comme le prototype', () => {
    const st = memoryStorage();
    saveSection(st, 'riv');
    expect(st.data.get('dep:sec')).toBe('"riv"');
  });
});
