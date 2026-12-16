import { describe, expect, it } from 'vitest';
import { canon, judge } from '../normalize';
import { evaluateTyped } from '../question';
import { DOMAINES, institutions, QUESTIONS } from './institutions';

describe('institutions : données', () => {
  it('ont au moins 20 questions par domaine, toutes rattachées à un domaine connu', () => {
    const ids = new Set(DOMAINES.map((d) => d.id));
    for (const q of QUESTIONS) expect(ids.has(q.domaine), q.id).toBe(true);
    for (const d of DOMAINES) expect(QUESTIONS.filter((q) => q.domaine === d.id).length, d.id).toBeGreaterThanOrEqual(20);
  });

  it('donnent exactement 3 mauvaises réponses, distinctes entre elles et de la bonne', () => {
    for (const q of QUESTIONS) {
      expect(q.faux, q.id).toHaveLength(3);
      const all = [q.reponse, ...q.faux].map(canon);
      expect(new Set(all).size, q.id).toBe(4);
    }
  });

  it('ont une question, une réponse et une explication non vides', () => {
    for (const q of QUESTIONS) {
      for (const s of [q.question, q.reponse, q.explication]) expect(s.trim(), q.id).not.toBe('');
    }
  });

  it('ne tolèrent aucune faute quand une mauvaise réponse ne diffère que par ses chiffres', () => {
    const letters = (s: string) => canon(s).replace(/\d/g, '');
    for (const q of QUESTIONS.filter((x) => /\d/.test(x.reponse) && x.faux.some((f) => letters(f) === letters(x.reponse)))) {
      expect(q.exact, q.id).toBe(true);
    }
  });

  it('refusent « Article 18 » pour « Article 16 » en saisie, malgré la tolérance d’orthographe', () => {
    const q = QUESTIONS.find((x) => x.reponse === 'Article 16');
    if (!q) throw new Error('question attendue');
    expect(judge('Article 18', [q.reponse], false)).toBe('almost');
    const entry = { itemId: q.id, kindId: q.domaine };
    expect(evaluateTyped(institutions, entry, 'Article 18')?.ok).toBe(false);
    expect(evaluateTyped(institutions, entry, 'article 16')?.ok).toBe(true);
    expect(evaluateTyped(institutions, entry, '16')?.ok).toBe(true);
  });
});
