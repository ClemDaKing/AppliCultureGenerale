import { describe, expect, it } from 'vitest';
import { loadPack } from './i18n/load';
import { advance, dayNumber, loadMastery, masteryKey, masteryProgress, questionKey, questionsOf, recordAnswer, type Mark } from './mastery';
import { DEFAULT_OPTIONS } from './options';
import { memoryStorage, type StorageAdapter } from './records';
import { createRegistry, registry } from './registry';
import type { AnyTheme } from './types';

const MON = 20_000;
const TUE = MON + 1;
const dep = registry.get('dep');
const gard = { itemId: '30', kindId: 'nom2pref' };
/** Joue une suite de réponses à la même question. */
const play = (...answers: readonly (readonly [boolean, number])[]) =>
  answers.reduce<Mark | undefined>((m, [ok, day]) => advance(m, ok, day), undefined);

describe('advance', () => {
  it('acquiert après deux bonnes réponses, deux jours différents', () => {
    expect(play([true, MON])?.level).toBe(1);
    expect(play([true, MON], [true, TUE])?.level).toBe(2);
    expect(play([true, MON], [true, TUE], [true, TUE + 1])?.level).toBe(2);
  });

  it('ne compte pas deux bonnes réponses le même jour', () => {
    expect(play([true, MON], [true, MON], [true, MON])?.level).toBe(1);
  });

  it('ne laisse pas une erreur se rattraper le jour même', () => {
    expect(play([false, MON], [true, MON])?.level).toBe(0);
    expect(play([false, MON], [true, MON], [true, TUE])?.level).toBe(1);
  });

  it('recule d’un cran à chaque erreur, jamais sous zéro', () => {
    expect(play([true, MON], [true, TUE], [false, TUE + 1])?.level).toBe(1);
    expect(play([true, MON], [false, MON], [false, MON])?.level).toBe(0);
  });

  it('ne retire rien après une longue absence', () => {
    expect(play([true, MON], [true, MON + 400])?.level).toBe(2);
  });
});

describe('dayNumber', () => {
  it('change à minuit, heure du joueur', () => {
    const late = dayNumber(new Date(2026, 11, 30, 23, 59));
    expect(dayNumber(new Date(2026, 11, 30, 0, 0))).toBe(late);
    expect(dayNumber(new Date(2026, 11, 31, 0, 1))).toBe(late + 1);
  });

  it('avance d’un jour aux changements d’heure et d’année', () => {
    for (const [y, m, d] of [[2026, 2, 29], [2026, 9, 25], [2026, 11, 31]] as const) {
      expect(dayNumber(new Date(y, m, d + 1)) - dayNumber(new Date(y, m, d))).toBe(1);
    }
  });
});

describe('stockage', () => {
  it('garde chaque thème sous sa clé, sans toucher aux records', () => {
    const st = memoryStorage({ 'dep:best:nom2pref': '{"score":7,"n":10}' });
    recordAnswer(st, 'dep', gard, true, MON);
    recordAnswer(st, 'dep', gard, true, TUE);
    recordAnswer(st, 'dep', { ...gard, kindId: 'nom2num' }, false, TUE);
    expect(masteryKey('dep')).toBe('ecolier:acquis:dep');
    expect(st.data.get('ecolier:acquis:dep')).toBe(`{"nom2pref:30":[2,${TUE}],"nom2num:30":[0,${TUE},1]}`);
    expect(st.data.get('dep:best:nom2pref')).toBe('{"score":7,"n":10}');
    expect(loadMastery(st, 'dep').get(questionKey(gard))).toEqual({ level: 2, day: TUE, missed: false });
    expect(loadMastery(st, 'dep').get('nom2num:30')).toEqual({ level: 0, day: TUE, missed: true });
    expect(loadMastery(st, 'riv').size).toBe(0);
  });

  it('ignore les entrées abîmées et garde les autres', () => {
    const st = memoryStorage({ 'ecolier:acquis:dep': '{"nom2pref:30":[1,20000],"a":[3,1],"b":[1],"c":"x","d":[1,-2],"e":[0.5,1],"f":null}' });
    expect([...loadMastery(st, 'dep').keys()]).toEqual(['nom2pref:30']);
    for (const raw of ['{', 'null', '[]', '3', '"x"']) {
      expect(loadMastery(memoryStorage({ 'ecolier:acquis:dep': raw }), 'dep').size).toBe(0);
    }
  });

  it('laisse jouer quand le stockage est interdit', () => {
    const broken: StorageAdapter = { getItem: () => { throw new Error('interdit'); }, setItem: () => { throw new Error('interdit'); } };
    expect(() => recordAnswer(broken, 'dep', gard, true, MON)).not.toThrow();
  });
});

describe('questionsOf', () => {
  it('compte 96 départements sur la carte et 101 dans les quatre autres jeux', () => {
    expect(questionsOf(dep)).toHaveLength(96 + 4 * 101);
  });

  it.each(registry.list().map((t) => [t.id, t] as const))('%s : questions uniques, toutes posables', (_id, theme) => {
    const t: AnyTheme = theme;
    const keys = questionsOf(t).map(questionKey);
    expect(new Set(keys).size).toBe(keys.length);
    const askable = new Set(t.pool({ ...DEFAULT_OPTIONS, count: 'all', elements: 'all' }).map((it) => it.id));
    expect(questionsOf(t).filter((q) => !askable.has(q.itemId))).toEqual([]);
  });
});

describe('masteryProgress', () => {
  const all = questionsOf(dep);
  const marks = (n: number, level: number) => new Map(all.slice(0, n).map((q) => [questionKey(q), { level, day: MON, missed: false }]));

  it('ne dit rien tant que le thème n’est pas commencé', () => {
    expect(masteryProgress(dep, new Map(), MON)).toBeNull();
    expect(masteryProgress(dep, new Map([['nom2pref:inconnu', { level: 2, day: MON, missed: false }]]), MON)).toBeNull();
  });

  it('compte les questions acquises et celles à confirmer', () => {
    expect(masteryProgress(dep, marks(5, 0), MON)).toEqual({ known: 0, review: 0, later: 5, total: 500, percent: 0 });
    expect(masteryProgress(dep, marks(5, 1), MON)).toEqual({ known: 0, review: 0, later: 5, total: 500, percent: 0 });
    expect(masteryProgress(dep, marks(120, 2), MON)).toEqual({ known: 120, review: 0, later: 0, total: 500, percent: 24 });
  });

  it('n’affiche 100 % que si tout est acquis, et 1 % dès la première', () => {
    expect(masteryProgress(dep, marks(1, 2), MON)?.percent).toBe(1);
    expect(masteryProgress(dep, marks(499, 2), MON)?.percent).toBe(99);
    expect(masteryProgress(dep, marks(500, 2), MON)?.percent).toBe(100);
  });

  it.each(['en', 'es', 'de', 'it'] as const)('garde les mêmes questions en %s : les acquis survivent à un changement de langue', async (locale) => {
    for (const t of createRegistry(await loadPack(locale)).list()) {
      const known = new Set(questionsOf(registry.get(t.id)).map(questionKey));
      expect(questionsOf(t).filter((q) => !known.has(questionKey(q))), t.id).toEqual([]);
    }
  });
});
