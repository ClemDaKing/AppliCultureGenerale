import { describe, expect, it } from 'vitest';
import { describeQuestion, evaluateClick, evaluateTyped } from '../question';
import { seededRng } from '../random';
import type { GameOptions } from '../types';
import { PRESIDENTS_US, presidentsUs } from './presidentsUs';

const OPTS: GameOptions = { count: 'all', style: 'type', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const subjectOf = (itemId: string, kindId: string) => describeQuestion(presidentsUs, { itemId, kindId }, OPTS, seededRng(1)).subject;

describe('données des présidents américains', () => {
  it('compte 47 présidences dans l’ordre, sans chevauchement', () => {
    expect(PRESIDENTS_US).toHaveLength(47);
    PRESIDENTS_US.forEach((p, i) => expect(p.rang).toBe(i + 1));
    for (let i = 1; i < PRESIDENTS_US.length; i++) {
      expect(presidentsUs.spanOf(PRESIDENTS_US[i]!).start).toBeGreaterThanOrEqual(presidentsUs.spanOf(PRESIDENTS_US[i - 1]!).end);
    }
    expect(PRESIDENTS_US.filter((p) => p.fin === null).map((p) => p.rang)).toEqual([47]);
  });

  it('tient dans la frise', () => {
    for (const p of PRESIDENTS_US) {
      const s = presidentsUs.spanOf(p);
      expect(s.start).toBeGreaterThan(presidentsUs.range.start);
      expect(s.end).toBeLessThan(presidentsUs.range.end);
    }
  });

  it('précise les deux mandats non consécutifs, et eux seuls', () => {
    const precised = PRESIDENTS_US.filter((p) => p.precision).map((p) => `${p.rang} ${p.nom} (${p.precision})`);
    expect(precised).toEqual([
      '22 Grover Cleveland (1er mandat)', '24 Grover Cleveland (2e mandat)',
      '45 Donald Trump (1er mandat)', '47 Donald Trump (2e mandat)',
    ]);
  });
});

describe('thème Présidents des États-Unis', () => {
  it('distingue les deux mandats dans les énoncés', () => {
    expect(subjectOf('47', 'place')).toEqual({ kind: 'text', text: 'Donald Trump (2e mandat)' });
    expect(subjectOf('22', 'succ')).toEqual({ kind: 'text', text: 'Grover Cleveland (1er mandat)' });
    expect(evaluateTyped(presidentsUs, { itemId: '22', kindId: 'succ' }, 'Benjamin Harrison')?.ok).toBe(true);
    expect(evaluateClick(presidentsUs, { itemId: '47', kindId: 'place' }, '45')?.ok).toBe(false);
  });

  it('accepte l’année de l’élection, sauf pour une succession', () => {
    expect(evaluateTyped(presidentsUs, { itemId: '44', kindId: 'debut' }, '2008')?.ok).toBe(true);
    expect(evaluateTyped(presidentsUs, { itemId: '44', kindId: 'debut' }, '2009')?.ok).toBe(true);
    expect(evaluateTyped(presidentsUs, { itemId: '10', kindId: 'debut' }, '1840')?.ok).toBe(false);
  });

  it('accepte les surnoms usuels', () => {
    expect(evaluateTyped(presidentsUs, { itemId: '35', kindId: 'mute' }, 'JFK')?.ok).toBe(true);
    expect(evaluateTyped(presidentsUs, { itemId: '32', kindId: 'mute' }, 'FDR')?.ok).toBe(true);
    expect(evaluateTyped(presidentsUs, { itemId: '45', kindId: 'mute' }, 'Trump')?.ok).toBe(true);
  });

  it('ne demande pas d’année pour une présidence sans année pleine', () => {
    expect(presidentsUs.kinds['annee']?.eligible?.(PRESIDENTS_US[8]!)).toBe(false);
    expect(subjectOf('47', 'annee')).toEqual({ kind: 'text', text: '2026' });
  });

  it('affiche le réglage du nombre de questions', () => {
    expect(presidentsUs.settings).toContain('count');
  });
});
