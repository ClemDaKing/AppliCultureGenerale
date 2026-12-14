import { describe, expect, it } from 'vitest';
import { canon } from '../normalize';
import { describeQuestion, evaluateTyped } from '../question';
import { seededRng } from '../random';
import { reviewFiche, reviewRows } from '../review';
import type { GameOptions } from '../types';
import { CHANSONS, chansons } from './chansons';
import { cinema, FILMS } from './cinema';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all' };
const idOf = (titre: string) => {
  const it = [...FILMS, ...CHANSONS].find((x) => x.titre === titre);
  if (!it) throw new Error(titre);
  return it.id;
};

describe.each([['films', FILMS], ['chansons', CHANSONS]] as const)('données : %s', (_n, items) => {
  it('a au moins 100 œuvres aux titres distincts', () => {
    expect(items.length).toBeGreaterThanOrEqual(100);
    expect(new Set(items.map((it) => canon(it.titre))).size).toBe(items.length);
  });

  it('a des années plausibles et des auteurs renseignés', () => {
    for (const it of items) {
      expect(it.annee, it.titre).toBeGreaterThanOrEqual(1900);
      expect(it.annee, it.titre).toBeLessThanOrEqual(2026);
      expect(it.auteur.trim(), it.titre).not.toBe('');
    }
  });

  it('est classée par titre (l’ordre ne trahit pas l’année)', () => {
    const titres = items.map((it) => it.titre);
    expect(titres).toEqual([...titres].sort((a, b) => a.localeCompare(b, 'fr')));
  });
});

describe('thèmes Cinéma et Chanson', () => {
  it('accepte tout film du même réalisateur, et seulement ceux-là', () => {
    const e = { itemId: idOf('Psychose'), kindId: 'oeuvre' };
    expect(evaluateTyped(cinema, e, 'Les Oiseaux')?.ok).toBe(true);
    expect(evaluateTyped(cinema, e, 'Vertigo')?.ok).toBe(true);
    expect(evaluateTyped(cinema, e, 'Le Parrain')?.ok).toBe(false);
  });

  it('ne propose en QCM aucun autre film du même réalisateur', () => {
    const hitchcock = FILMS.filter((f) => f.auteur === 'Alfred Hitchcock').map((f) => f.titre);
    for (let seed = 1; seed <= 20; seed++) {
      const v = describeQuestion(cinema, { itemId: idOf('Psychose'), kindId: 'oeuvre' }, OPTS, seededRng(seed));
      if (v.input.kind !== 'choices') throw new Error('QCM attendu');
      expect(v.input.choices.filter((c) => hitchcock.includes(c))).toEqual(['Psychose']);
    }
  });

  it('accepte le nom de famille de l’auteur, et l’année exacte seulement', () => {
    expect(evaluateTyped(cinema, { itemId: idOf('Titanic'), kindId: 'auteur' }, 'Cameron')?.ok).toBe(true);
    expect(evaluateTyped(chansons, { itemId: idOf('La Vie en rose'), kindId: 'auteur' }, 'piaf')?.ok).toBe(true);
    expect(evaluateTyped(chansons, { itemId: idOf('Bohemian Rhapsody'), kindId: 'annee' }, '1975')?.ok).toBe(true);
    expect(evaluateTyped(chansons, { itemId: idOf('Bohemian Rhapsody'), kindId: 'annee' }, '1976')?.ok).toBe(false);
  });

  it('cache les réponses en révision', () => {
    expect(cinema.review.columns).toEqual(['Titre']);
    expect(reviewFiche(cinema, idOf('Titanic'))).toBeNull();
    expect(reviewRows(chansons)[0]?.cells).toHaveLength(1);
  });

  it('a ses propres modes et textes', () => {
    expect(chansons.modes.map((m) => m.title)).toEqual(['Chanson → interprète', 'Chanson → année', 'Interprète → chanson', 'Mélange']);
    expect(cinema.fields.map((f) => f.label)).toEqual(['Réalisateur', 'Année']);
  });
});
