import { describe, expect, it } from 'vitest';
import { describeQuestion, evaluateTyped, ficheOf } from '../question';
import { seededRng } from '../random';
import type { GameOptions } from '../types';
import { CHANCELIERS, chanceliers } from './chanceliers';
import { presidents } from './presidents';

const OPTS: GameOptions = { count: 'all', style: 'type', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };

describe('données des chanceliers', () => {
  it('compte 10 chanceliers dans l’ordre, sans chevauchement', () => {
    expect(CHANCELIERS).toHaveLength(10);
    CHANCELIERS.forEach((c, i) => expect(c.rang).toBe(i + 1));
    for (let i = 1; i < CHANCELIERS.length; i++) {
      expect(chanceliers.spanOf(CHANCELIERS[i]!).start).toBeGreaterThanOrEqual(chanceliers.spanOf(CHANCELIERS[i - 1]!).end);
    }
    expect(CHANCELIERS.filter((c) => c.fin === null).map((c) => c.nom)).toEqual(['Friedrich Merz']);
  });

  it('tient dans la frise', () => {
    for (const c of CHANCELIERS) {
      const s = chanceliers.spanOf(c);
      expect(s.start).toBeGreaterThan(chanceliers.range.start);
      expect(s.end).toBeLessThan(chanceliers.range.end);
    }
  });
});

describe('thème Chanceliers allemands', () => {
  it('ne demande jamais une année future', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const v = describeQuestion(chanceliers, { itemId: '10', kindId: 'annee' }, OPTS, seededRng(seed));
      expect(v.subject).toEqual({ kind: 'text', text: '2026' });
    }
  });

  it('accepte le nom court et l’orthographe sans tréma', () => {
    expect(evaluateTyped(chanceliers, { itemId: '7', kindId: 'mute' }, 'Schroeder')?.ok).toBe(true);
    expect(evaluateTyped(chanceliers, { itemId: '7', kindId: 'mute' }, 'schroder')?.ok).toBe(true);
    expect(evaluateTyped(chanceliers, { itemId: '4', kindId: 'succ' }, 'Schmidt')?.ok).toBe(true);
  });

  it('a ses propres textes et identifiants de mode', () => {
    expect(chanceliers.modes.map((m) => m.id)).toEqual(['chfrise', 'chmuette', 'channee', 'chdebut', 'chsucc', 'chmelange']);
    expect(chanceliers.kinds['annee']?.label).toBe('Qui était chancelier fédéral cette année-là ?');
    expect(chanceliers.review.columns).toEqual(['N°', 'Chancelier', 'Période']);
    expect(ficheOf(chanceliers, '8')).toEqual({ kind: 'leader', tag: 'Chancelier n° 8', nom: 'Angela Merkel', details: ['2005 – 2021'] });
  });

  it('garde les identifiants de mode des présidents (records conservés)', () => {
    expect(presidents.modes.map((m) => m.id)).toEqual(['pfrise', 'pmuette', 'pannee', 'pdebut', 'psucc', 'pmelange']);
    expect(presidents.kinds['place']?.help).toBe('La frise va de 1959 à aujourd\'hui ; chaque bloc est une présidence.');
  });
});
