import { describe, expect, it } from 'vitest';
import { buildQueue, itemOf, kindOf, makeChoices } from './queue';
import { seededRng } from './random';
import { registry } from './registry';
import { departements } from './themes/departements';
import { rivieres } from './themes/rivieres';
import type { GameOptions } from './types';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const mode = (id: string) => {
  const found = registry.findMode(id);
  if (!found) throw new Error(id);
  return found;
};

describe('buildQueue', () => {
  it('tronque au nombre demandé, sans doublon', () => {
    const { theme, mode: m } = mode('num2nom');
    const q = buildQueue(theme, m, { ...OPTS, count: 10 }, seededRng(1));
    expect(q).toHaveLength(10);
    expect(new Set(q.map((e) => e.itemId)).size).toBe(10);
    expect(q.every((e) => e.kindId === 'num2nom')).toBe(true);
  });

  it('pose tout avec « tous », outre-mer compris', () => {
    const { theme, mode: m } = mode('nom2pref');
    expect(buildQueue(theme, m, OPTS, seededRng(2))).toHaveLength(101);
  });

  it('exclut l’outre-mer si l’option est décochée', () => {
    const { theme, mode: m } = mode('num2nom');
    const q = buildQueue(theme, m, { ...OPTS, dom: false }, seededRng(3));
    expect(q).toHaveLength(96);
    expect(q.some((e) => e.itemId.length === 3)).toBe(false);
  });

  it('exclut toujours l’outre-mer du mode carte', () => {
    const { theme, mode: m } = mode('carte');
    const q = buildQueue(theme, m, OPTS, seededRng(4));
    expect(q).toHaveLength(96);
    expect(q.some((e) => e.itemId.length === 3)).toBe(false);
  });

  it('en mélange, garde l’outre-mer mais ne lui pose jamais la question carte', () => {
    const { theme, mode: m } = mode('melange');
    const q = buildQueue(theme, m, OPTS, seededRng(5));
    expect(q).toHaveLength(101);
    for (const e of q) if (e.itemId.length === 3) expect(e.kindId).not.toBe('map');
    expect(new Set(q.map((e) => e.kindId)).size).toBe(5);
  });

  it('limite aux 5 grands fleuves si demandé', () => {
    const { theme, mode: m } = mode('rmelange');
    const q = buildQueue(theme, m, { ...OPTS, grands: true }, seededRng(6));
    expect(q.map((e) => e.itemId).sort()).toEqual(['garonne', 'loire', 'rhin', 'rhone', 'seine']);
  });

  it('est déterministe avec une graine', () => {
    const { theme, mode: m } = mode('melange');
    expect(buildQueue(theme, m, OPTS, seededRng(7))).toEqual(buildQueue(theme, m, OPTS, seededRng(7)));
  });
});

describe('makeChoices', () => {
  it('donne la bonne réponse et 3 distracteurs uniques', () => {
    const c = makeChoices('b', ['a', 'b', 'c', 'c', 'd', 'e', 'b'], seededRng(1));
    expect(c).toHaveLength(4);
    expect(c).toContain('b');
    expect(new Set(c).size).toBe(4);
  });

  it('a moins de 4 choix s’il y a moins de 3 distracteurs', () => {
    const c = makeChoices('x', ['x', 'y', 'y'], seededRng(2));
    expect([...c].sort()).toEqual(['x', 'y']);
  });

  it('mélange la position de la bonne réponse', () => {
    const pool = ['a', 'b', 'c', 'd', 'e', 'f'];
    const positions = new Set<number>();
    const rng = seededRng(3);
    for (let i = 0; i < 50; i++) positions.add(makeChoices('a', pool, rng).indexOf('a'));
    expect(positions.size).toBe(4);
  });
});

describe('itemOf et kindOf', () => {
  it('retrouvent un item et un type', () => {
    expect(itemOf(departements, '2A').id).toBe('2A');
    expect(kindOf(rivieres, 'rdest').label).toMatch(/se jette/);
  });

  it('lèvent une erreur sinon', () => {
    expect(() => itemOf(departements, '00')).toThrow();
    expect(() => kindOf(departements, 'rmap')).toThrow();
  });
});
