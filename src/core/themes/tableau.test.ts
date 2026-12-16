import { describe, expect, it } from 'vitest';
import { PERIODIC_MARKERS, PERIODIC_SIZE, periodicCell } from '../periodic';
import { describeQuestion, evaluateClick, evaluateTyped, ficheOf } from '../question';
import { buildQueue } from '../queue';
import { seededRng } from '../random';
import type { GameOptions } from '../types';
import { ELEMENTS, elementPool, FAMILLES, tableau } from './tableau';

const OPTS: GameOptions = { count: 10, style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const cell = (z: number) => periodicCell(z);

describe('positions dans le tableau', () => {
  it('place les éléments repères à leur case', () => {
    expect(cell(1)).toEqual({ row: 1, col: 1 });
    expect(cell(2)).toEqual({ row: 1, col: 18 });
    expect(cell(5)).toEqual({ row: 2, col: 13 });
    expect(cell(26)).toEqual({ row: 4, col: 8 });
    expect(cell(56)).toEqual({ row: 6, col: 2 });
    expect(cell(72)).toEqual({ row: 6, col: 4 });
    expect(cell(79)).toEqual({ row: 6, col: 11 });
    expect(cell(104)).toEqual({ row: 7, col: 4 });
    expect(cell(118)).toEqual({ row: 7, col: 18 });
  });

  it('sort les lanthanides et les actinides sur les lignes 9 et 10', () => {
    expect(cell(57)).toEqual({ row: 9, col: 3 });
    expect(cell(71)).toEqual({ row: 9, col: 17 });
    expect(cell(89)).toEqual({ row: 10, col: 3 });
    expect(cell(103)).toEqual({ row: 10, col: 17 });
  });

  it('donne une case unique, dans la grille, à chacun des 118 éléments', () => {
    const keys = ELEMENTS.map((e) => {
      const c = cell(e.z);
      expect(c.row).toBeGreaterThanOrEqual(1);
      expect(c.row).toBeLessThanOrEqual(PERIODIC_SIZE.rows);
      expect(c.col).toBeGreaterThanOrEqual(1);
      expect(c.col).toBeLessThanOrEqual(PERIODIC_SIZE.cols);
      return `${c.row}:${c.col}`;
    });
    expect(new Set(keys).size).toBe(118);
    for (const m of PERIODIC_MARKERS) expect(keys).not.toContain(`${m.row}:${m.col}`);
  });

  it('refuse un numéro atomique hors tableau', () => {
    expect(() => cell(0)).toThrow();
    expect(() => cell(119)).toThrow();
  });
});

describe('données des éléments', () => {
  it('a 118 éléments aux symboles et noms uniques, dans l’ordre', () => {
    expect(ELEMENTS).toHaveLength(118);
    ELEMENTS.forEach((e, i) => expect(e.z).toBe(i + 1));
    expect(new Set(ELEMENTS.map((e) => e.symbole)).size).toBe(118);
    expect(new Set(ELEMENTS.map((e) => e.nom)).size).toBe(118);
  });

  it('range les gaz nobles dans la colonne 18 et les alcalins dans la colonne 1', () => {
    for (const e of ELEMENTS) {
      if (e.famille === 'gaz-noble') expect(cell(e.z).col, e.nom).toBe(18);
      if (e.famille === 'alcalin') expect(cell(e.z).col, e.nom).toBe(1);
    }
  });

  it('a un libellé français pour chaque famille', () => {
    expect(Object.keys(FAMILLES)).toHaveLength(10);
    expect(ficheOf(tableau, '26')).toEqual({
      kind: 'element', z: 26, symbole: 'Fe', nom: 'Fer', famille: 'transition', familleLabel: 'métal de transition',
    });
  });
});

describe('thème Tableau périodique', () => {
  it('limite aux 20 ou 36 premiers éléments', () => {
    expect(elementPool({ ...OPTS, elements: 20 })).toHaveLength(20);
    expect(elementPool({ ...OPTS, elements: 36 })).toHaveLength(36);
    expect(elementPool(OPTS)).toHaveLength(118);
    const mode = tableau.modes.find((m) => m.id === 'tmelange');
    if (!mode) throw new Error('tmelange');
    const q = buildQueue(tableau, mode, { ...OPTS, count: 'all', elements: 20 }, seededRng(1));
    expect(q).toHaveLength(20);
  });

  it('tire les distracteurs parmi les éléments retenus', () => {
    const v = describeQuestion(tableau, { itemId: '8', kindId: 'sym2nom' }, { ...OPTS, elements: 20 }, seededRng(2));
    expect(v.subject).toEqual({ kind: 'text', text: 'O' });
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    const premiers = ELEMENTS.slice(0, 20).map((e) => e.nom);
    for (const c of v.input.choices) expect(premiers).toContain(c);
  });

  it('demande le symbole exact, sans tolérance, mais sans tenir compte de la casse', () => {
    const e = { itemId: '26', kindId: 'nom2sym' };
    expect(evaluateTyped(tableau, e, 'fe')?.ok).toBe(true);
    expect(evaluateTyped(tableau, e, 'F')?.ok).toBe(false);
  });

  it('accepte les autres noms et tolère une faute sur les noms', () => {
    expect(evaluateTyped(tableau, { itemId: '74', kindId: 'sym2nom' }, 'wolfram')?.ok).toBe(true);
    expect(evaluateTyped(tableau, { itemId: '8', kindId: 'z2nom' }, 'oxigène')?.note).toEqual({ kind: 'spelling', right: 'Oxygène' });
  });

  it('juge un clic sur une case et nomme l’élément cliqué', () => {
    const e = { itemId: '26', kindId: 'cell' };
    expect(evaluateClick(tableau, e, '26')?.ok).toBe(true);
    expect(evaluateClick(tableau, e, '27')).toEqual({ ok: false, given: 'Cobalt', note: { kind: 'clicked', pickedId: '27', name: 'Cobalt' } });
  });

  it('allume la case du tableau muet sans montrer de sujet', () => {
    const v = describeQuestion(tableau, { itemId: '10', kindId: 'mute' }, OPTS, seededRng(3));
    expect(v.map).toBe('lit');
    expect(v.subject).toEqual({ kind: 'none' });
  });
});
