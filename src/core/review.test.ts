import { describe, expect, it } from 'vitest';
import { matchesSearch, reviewFiche, reviewRows } from './review';
import { culture } from './themes/culture';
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

  it('ne dévoile aucune réponse de culture générale', () => {
    const fr = reviewRows(culture).find((r) => r.id === 'fr');
    expect(fr?.cells.map((c) => c.text)).toEqual(['fr', 'France']);
    expect(find('paris', reviewRows(culture))).toEqual([]);
    expect(find('euro', reviewRows(culture))).toEqual([]);
    expect(find('france', reviewRows(culture))).toEqual(['fr']);
    expect(reviewFiche(culture, 'fr')).toBeNull();
    expect(reviewRows(culture).slice(0, 3).map((r) => r.id)).toEqual(['af', 'za', 'al']);
    expect(reviewFiche(departements, '75')).not.toBeNull();
  });
});
