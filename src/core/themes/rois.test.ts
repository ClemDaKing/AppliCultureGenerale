import { describe, expect, it } from 'vitest';
import { evaluateTyped, ficheOf } from '../question';
import { ROIS, rois } from './rois';

const typed = (itemId: string, kindId: string, input: string) => evaluateTyped(rois, { itemId, kindId }, input)?.ok;
const idOf = (nom: string) => {
  const r = ROIS.find((x) => x.nom === nom);
  if (!r) throw new Error(nom);
  return r.id;
};

describe('données des rois de France', () => {
  it('compte 35 rois dans l’ordre, sans chevauchement, d’Hugues Capet à Louis-Philippe', () => {
    expect(ROIS).toHaveLength(35);
    ROIS.forEach((r, i) => expect(r.rang).toBe(i + 1));
    for (let i = 1; i < ROIS.length; i++) {
      expect(rois.spanOf(ROIS[i]!).start).toBeGreaterThanOrEqual(rois.spanOf(ROIS[i - 1]!).end);
    }
    expect(ROIS[0]?.nom).toBe('Hugues Capet');
    expect(ROIS.at(-1)?.nom).toBe('Louis-Philippe Ier');
    expect(ROIS.every((r) => r.fin !== null)).toBe(true);
  });

  it('ne compte ni Jean Ier le Posthume ni les empereurs', () => {
    const noms = ROIS.map((r) => r.nom);
    expect(noms).not.toContain('Jean Ier');
    expect(noms.some((n) => n.startsWith('Napoléon'))).toBe(false);
    expect(noms.indexOf('Philippe V')).toBe(noms.indexOf('Louis X') + 1);
  });

  it('tient dans la frise', () => {
    for (const r of ROIS) {
      const s = rois.spanOf(r);
      expect(s.start).toBeGreaterThan(rois.range.start);
      expect(s.end).toBeLessThan(rois.range.end);
    }
  });

  it('range les rois par dynasties successives', () => {
    const suite = ROIS.map((r) => r.dynastie).filter((d, i, a) => d !== a[i - 1]);
    expect(suite).toEqual(['Capétiens directs', 'Valois', 'Valois-Orléans', 'Valois-Angoulême', 'Bourbons', 'Orléans']);
  });
});

describe('thème Rois de France', () => {
  it('refuse un numéro voisin, accepte les chiffres arabes et les surnoms', () => {
    const louis14 = idOf('Louis XIV');
    expect(typed(louis14, 'mute', 'Louis XV')).toBe(false);
    expect(typed(louis14, 'mute', 'louis xiv')).toBe(true);
    expect(typed(louis14, 'mute', 'Louis 14')).toBe(true);
    expect(typed(louis14, 'mute', 'le Roi-Soleil')).toBe(true);
    expect(typed(idOf('Louis IX'), 'mute', 'saint louis')).toBe(true);
    expect(typed(idOf('François Ier'), 'mute', 'François 1er')).toBe(true);
    expect(typed(idOf('Henri III'), 'succ', 'Henri IV')).toBe(true);
  });

  it('demande l’année de début avec trois chiffres pour Hugues Capet', () => {
    expect(typed('1', 'debut', '987')).toBe(true);
    expect(rois.kinds['place']?.help).toBe('La frise va de 987 à 1848 ; chaque bloc est un règne.');
  });

  it('montre la dynastie sur la fiche et dans la révision', () => {
    expect(ficheOf(rois, idOf('Henri IV'))).toEqual({ kind: 'leader', tag: 'Roi n° 28', nom: 'Henri IV', details: ['1589 – 1610', 'Bourbons'] });
    expect(rois.review.columns).toEqual(['N°', 'Roi', 'Période', 'Dynastie']);
  });

  it('ne pose pas « année → roi » pour un règne sans année pleine', () => {
    const francois2 = ROIS.find((r) => r.nom === 'François II');
    expect(francois2 && rois.kinds['annee']?.eligible?.(francois2)).toBe(false);
  });
});
