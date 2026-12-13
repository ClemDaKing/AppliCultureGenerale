import { describe, expect, it } from 'vitest';
import france from '../data/geo/france-deps.json';
import { FRANCE_SIZE, loadGeo } from './geo';
import { departements } from './themes/departements';
import { RIVS } from './themes/rivieres';

describe('tracés chargés à la demande', () => {
  it('garde le repère des données', () => {
    expect(FRANCE_SIZE).toEqual({ w: france.w, h: france.h });
  });

  it('renvoie toujours la même promesse', () => {
    expect(loadGeo()).toBe(loadGeo());
  });

  it('contient un tracé par département métropolitain et par cours d’eau', async () => {
    const geo = await loadGeo();
    const metro = departements.items.filter((d) => !d.dom).map((d) => d.num).sort();
    expect(Object.keys(geo.deps).sort()).toEqual(metro);
    for (const r of RIVS) expect(geo.rivers[r.key], r.key).toBeTruthy();
  });
});
