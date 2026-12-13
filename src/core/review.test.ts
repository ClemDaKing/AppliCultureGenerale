import { describe, expect, it } from 'vitest';
import { matchesSearch, reviewRows } from './review';
import { departements } from './themes/departements';
import { rivieres } from './themes/rivieres';

const deps = reviewRows(departements);
const rivs = reviewRows(rivieres);
const find = (q: string, rows = deps) => rows.filter((r) => matchesSearch(r, q)).map((r) => r.id);

describe('révision', () => {
  it('a une ligne par item', () => {
    expect(deps).toHaveLength(101);
    expect(rivs).toHaveLength(49);
  });

  it('montre tout pour une recherche vide', () => {
    expect(find('')).toHaveLength(101);
    expect(find(' - ')).toHaveLength(101);
  });

  it('cherche par numéro, nom ou préfecture, sans accents', () => {
    expect(find('09')).toContain('09');
    expect(find('ariege')).toEqual(['09']);
    expect(find('FOIX')).toEqual(['09']);
    expect(find('2a')).toEqual(['2A']);
  });

  it('cherche un cours d’eau par sa destination', () => {
    expect(find('saone', rivs)).toEqual(['saone', 'doubs']);
  });
});
