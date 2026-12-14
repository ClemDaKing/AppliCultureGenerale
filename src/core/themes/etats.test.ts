import { describe, expect, it } from 'vitest';
import { canon } from '../normalize';
import { evaluateClick, evaluateTyped } from '../question';
import { etats, NORTHEAST_IDS, STATES } from './etats';

describe('thème États-Unis', () => {
  it('a 50 États aux codes, noms et capitales distincts', () => {
    expect(STATES).toHaveLength(50);
    for (const key of [(s: (typeof STATES)[number]) => s.code, (s: (typeof STATES)[number]) => canon(s.nom), (s: (typeof STATES)[number]) => canon(s.capitale)]) {
      expect(new Set(STATES.map(key)).size).toBe(50);
    }
    for (const s of STATES) expect(s.code).toMatch(/^[A-Z]{2}$/);
  });

  it('vise des États existants avec le bouton « Nord-Est »', () => {
    expect(etats.shortcut?.ids).toEqual(NORTHEAST_IDS);
    for (const id of NORTHEAST_IDS) expect(STATES.some((s) => s.id === id), id).toBe(true);
  });

  it('accepte le nom anglais et les variantes de capitale', () => {
    expect(evaluateTyped(etats, { itemId: 'CA', kindId: 'etnom' }, 'California')?.ok).toBe(true);
    expect(evaluateTyped(etats, { itemId: 'CA', kindId: 'etcode' }, 'Californie')?.ok).toBe(true);
    expect(evaluateTyped(etats, { itemId: 'LA', kindId: 'etcap' }, 'Baton Rouge')?.ok).toBe(true);
    expect(evaluateTyped(etats, { itemId: 'MN', kindId: 'etcap' }, 'St. Paul')?.ok).toBe(true);
  });

  it('ne confond pas les deux Caroline ni les deux Dakota', () => {
    expect(evaluateTyped(etats, { itemId: 'NC', kindId: 'etville' }, 'Caroline du Sud')?.ok).toBe(false);
    expect(evaluateTyped(etats, { itemId: 'SD', kindId: 'etcode' }, 'Dakota du Nord')?.ok).toBe(false);
  });

  it('juge un clic sur la carte', () => {
    expect(evaluateClick(etats, { itemId: 'TX', kindId: 'etmap' }, 'TX')?.ok).toBe(true);
    expect(evaluateClick(etats, { itemId: 'TX', kindId: 'etmap' }, 'OK')?.ok).toBe(false);
  });
});
