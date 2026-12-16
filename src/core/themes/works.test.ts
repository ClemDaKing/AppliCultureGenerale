import { describe, expect, it } from 'vitest';
import { canon } from '../normalize';
import { describeQuestion, evaluateTyped } from '../question';
import { seededRng } from '../random';
import { reviewFiche, reviewRows } from '../review';
import type { GameOptions } from '../types';
import { CHANSONS, chansons } from './chansons';
import { cinema, FILMS } from './cinema';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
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

  it('a des années plausibles, des auteurs et des pays connus', () => {
    const known = new Set(['France', 'Belgique', 'Canada', 'États-Unis', 'Royaume-Uni', 'Italie', 'Allemagne', 'Japon',
      'Corée du Sud', 'Suède', 'Barbade', 'Porto Rico', 'Nouvelle-Zélande', 'Union soviétique', 'Espagne', 'Mexique',
      'Brésil', 'Chine', 'Hong Kong', 'Taïwan', 'Inde', 'Iran', 'Turquie', 'Danemark', 'Norvège', 'Pologne',
      'Tchécoslovaquie', 'Yougoslavie', 'Grèce', 'Suisse', 'Autriche', 'Australie', 'Algérie', 'Sénégal', 'Mauritanie',
      'Thaïlande', 'Roumanie', 'Irlande', 'Luxembourg', 'Tchéquie', 'Jamaïque', 'Colombie', 'Pays-Bas']);
    for (const it of items) {
      for (const p of it.pays.split(', ')) expect(known.has(p), `${it.titre} : ${p}`).toBe(true);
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
    expect(chansons.modes.map((m) => m.title)).toEqual([
      'Chanson → interprète', 'Chanson → année', 'Chanson → décennie', 'Interprète → chanson', 'Interprète → pays', 'Mélange',
    ]);
    expect(cinema.modes.map((m) => m.id)).toEqual(['filmauteur', 'filmannee', 'filmdecennie', 'filmoeuvre', 'filmacteur', 'filmpays', 'filmmelange']);
    expect(cinema.fields.map((f) => f.label)).toEqual(['Réalisateur', 'Année', 'Acteurs', 'Pays', 'Récompenses']);
    expect(chansons.fields.map((f) => f.label)).toEqual(['Interprète', 'Année', 'Pays']);
  });

  it('pose la décennie sans tolérance, avec les décennies voisines en QCM', () => {
    const e = { itemId: idOf('Titanic'), kindId: 'decennie' };
    expect(evaluateTyped(cinema, e, 'Années 1990')?.ok).toBe(true);
    expect(evaluateTyped(cinema, e, '1990')?.ok).toBe(true);
    expect(evaluateTyped(cinema, e, 'années 90')?.ok).toBe(true);
    expect(evaluateTyped(cinema, e, 'Années 1980')?.ok).toBe(false);
    const v = describeQuestion(cinema, e, OPTS, seededRng(3));
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    expect(v.input.choices).toContain('Années 1990');
    for (const c of v.input.choices) expect(Math.abs(Number(c.slice(-4)) - 1990)).toBeLessThanOrEqual(30);
  });

  it('accepte tout rôle principal, et ne propose en QCM aucun autre acteur du film', () => {
    const e = { itemId: idOf('Les Bronzés'), kindId: 'acteur' };
    expect(evaluateTyped(cinema, e, 'Thierry Lhermitte')?.ok).toBe(true);
    expect(evaluateTyped(cinema, e, 'Jean Reno')?.ok).toBe(false);
    const cast = FILMS.find((f) => f.titre === 'Les Bronzés')?.acteurs ?? [];
    for (let seed = 1; seed <= 20; seed++) {
      const v = describeQuestion(cinema, e, OPTS, seededRng(seed));
      if (v.input.kind !== 'choices') throw new Error('QCM attendu');
      expect(v.input.choices.filter((c) => cast.includes(c))).toHaveLength(1);
    }
  });

  it('ne pose pas la question du pays pour une coproduction, ni deux fois le même interprète', () => {
    const pays = cinema.kinds.pays;
    const acteur = cinema.kinds.acteur;
    if (!pays?.eligible || !acteur?.eligible) throw new Error('éligibilité attendue');
    const film = (t: string) => FILMS.find((f) => f.titre === t);
    expect(pays.eligible(film('Inception') ?? FILMS[0]!)).toBe(false);
    expect(pays.eligible(film('Titanic') ?? FILMS[0]!)).toBe(true);
    expect(acteur.eligible(film('Toy Story') ?? FILMS[0]!)).toBe(false);
    const chantPays = chansons.kinds.pays;
    if (!chantPays?.eligible) throw new Error('éligibilité attendue');
    expect(CHANSONS.filter((c) => c.auteur === 'Édith Piaf' && chantPays.eligible?.(c))).toHaveLength(1);
    expect(evaluateTyped(chansons, { itemId: idOf('Bohemian Rhapsody'), kindId: 'pays' }, 'Angleterre')?.ok).toBe(true);
  });
});
