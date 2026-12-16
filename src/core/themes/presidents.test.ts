import { describe, expect, it } from 'vitest';
import { innerYears } from '../chrono';
import { describeQuestion, evaluateClick, evaluateTyped, ficheOf } from '../question';
import { buildQueue } from '../queue';
import { seededRng } from '../random';
import type { GameOptions } from '../types';
import { PRESIDENTS, presidents } from './presidents';

const OPTS: GameOptions = { count: 'all', style: 'type', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const modeOf = (id: string) => {
  const m = presidents.modes.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
};

describe('données des présidents', () => {
  it('a 8 présidents dans l’ordre, chacun commençant quand le précédent finit', () => {
    expect(PRESIDENTS).toHaveLength(8);
    PRESIDENTS.forEach((p, i) => expect(p.rang).toBe(i + 1));
    for (let i = 1; i < PRESIDENTS.length; i++) {
      const prev = presidents.spanOf(PRESIDENTS[i - 1]!);
      const cur = presidents.spanOf(PRESIDENTS[i]!);
      expect(cur.start).toBeGreaterThanOrEqual(prev.end);
      expect(cur.start - prev.end).toBeLessThan(0.2); // intérim de quelques semaines au plus
    }
  });

  it('n’a qu’un mandat en cours, le dernier, et tout tient dans la frise', () => {
    expect(PRESIDENTS.filter((p) => p.fin === null).map((p) => p.rang)).toEqual([8]);
    for (const p of PRESIDENTS) {
      const s = presidents.spanOf(p);
      expect(s.start).toBeGreaterThan(presidents.range.start);
      expect(s.end).toBeLessThan(presidents.range.end);
      expect(innerYears(s).length, p.nom).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('thème Présidents', () => {
  it('tire une année entièrement comprise dans le mandat', () => {
    for (let seed = 1; seed < 30; seed++) {
      const v = describeQuestion(presidents, { itemId: '2', kindId: 'annee' }, OPTS, seededRng(seed));
      if (v.subject.kind !== 'text') throw new Error('texte attendu');
      expect(['1970', '1971', '1972', '1973']).toContain(v.subject.text);
    }
  });

  it('n’interroge pas sur le successeur du président en exercice', () => {
    const q = buildQueue(presidents, modeOf('psucc'), OPTS, seededRng(4));
    expect(q).toHaveLength(7);
    expect(q.map((e) => e.itemId)).not.toContain('8');
    expect(evaluateTyped(presidents, { itemId: '2', kindId: 'succ' }, 'Giscard')?.ok).toBe(true);
  });

  it('accepte le nom court et tolère une faute sur les noms', () => {
    const e = { itemId: '3', kindId: 'mute' };
    expect(evaluateTyped(presidents, e, 'VGE')?.ok).toBe(true);
    expect(evaluateTyped(presidents, { itemId: '4', kindId: 'annee' }, 'Miterrand')?.note).toEqual({ kind: 'spelling', right: 'François Mitterrand' });
  });

  it('demande l’année exacte, 1958 étant acceptée pour de Gaulle', () => {
    expect(evaluateTyped(presidents, { itemId: '5', kindId: 'debut' }, '1995')?.ok).toBe(true);
    expect(evaluateTyped(presidents, { itemId: '5', kindId: 'debut' }, '1996')?.ok).toBe(false);
    expect(evaluateTyped(presidents, { itemId: '1', kindId: 'debut' }, '1958')?.ok).toBe(true);
  });

  it('juge un clic sur la frise et nomme le président cliqué', () => {
    expect(evaluateClick(presidents, { itemId: '4', kindId: 'place' }, '4')?.ok).toBe(true);
    expect(evaluateClick(presidents, { itemId: '4', kindId: 'place' }, '5')?.note).toEqual({ kind: 'clicked', pickedId: '5', name: 'Jacques Chirac' });
  });

  it('donne la fiche avec la période et le nombre de mandats', () => {
    expect(ficheOf(presidents, '8')).toEqual({ kind: 'leader', tag: 'Président n° 8', nom: 'Emmanuel Macron', details: ['depuis 2017', '2 mandats'] });
    expect(ficheOf(presidents, '1')).toMatchObject({ details: ['1959 – 1969', '2 mandats'] });
  });
});
