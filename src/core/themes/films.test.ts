import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS } from '../options';
import type { FilmFilter } from '../types';
import { cinema, FILMS } from './cinema';
import { chansons } from './chansons';
import { isFrench } from './works';

const pool = (films: FilmFilter) => cinema.pool({ ...DEFAULT_OPTIONS, films });
const film = (titre: string) => {
  const f = FILMS.find((x) => x.titre === titre);
  if (!f) throw new Error(titre);
  return f;
};

describe('Cinéma : films français, étrangers et primés', () => {
  it('compte au moins 200 films français et 200 films étrangers', () => {
    expect(FILMS.filter(isFrench).length).toBeGreaterThanOrEqual(200);
    expect(FILMS.filter((f) => !isFrench(f)).length).toBeGreaterThanOrEqual(200);
  });

  it('a tous les Oscars du meilleur film (98) et toutes les Palmes d’or et Grands Prix (79), tous les César (52)', () => {
    const count = (p: string) => FILMS.filter((f) => f.prix?.includes(p)).length;
    expect(count('Oscar du meilleur film')).toBe(98);
    expect(count('Palme d’or') + count('Grand Prix du Festival de Cannes')).toBe(79);
    expect(count('César du meilleur film')).toBe(52);
  });

  it('filtre les films selon le réglage, la France en premier pays faisant un film français', () => {
    expect(pool('all')).toHaveLength(FILMS.length);
    expect(pool('fr').length + pool('etranger').length).toBe(FILMS.length);
    expect(pool('fr').map((f) => f.titre)).toContain('Amour');
    expect(pool('etranger').map((f) => f.titre)).toContain('Les Invasions barbares');
    expect(pool('primes').every((f) => (f.prix?.length ?? 0) > 0)).toBe(true);
    expect(pool('primes').map((f) => f.titre)).toEqual(expect.arrayContaining(['Pulp Fiction', 'Parasite', 'La Haine']));
  });

  it('n’offre le réglage qu’au cinéma, et affiche « — » quand les acteurs ne sont pas retenus', () => {
    expect(cinema.settings).toEqual(['count', 'films']);
    expect(chansons.settings).toEqual(['count']);
    const acteurs = cinema.fields.find((f) => f.label === 'Acteurs');
    expect(acteurs?.value(film('Shoah'))).toBe('—');
    expect(acteurs?.value(film('Toy Story'))).toBe('Film d’animation');
    const prix = cinema.fields.find((f) => f.label === 'Récompenses');
    expect(prix?.value(film('Parasite'))).toBe('Oscar du meilleur film, Palme d’or');
    expect(prix?.value(film('Matrix'))).toBe('—');
  });
});
