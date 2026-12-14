import { describe, expect, it } from 'vitest';
import france from '../data/geo/france-deps.json';
import body from '../data/geo/squelette.json';
import usa from '../data/geo/us-states.json';
import { BODY_MAP, FRANCE_MAP, loadGeo, USA_MAP } from './geo';
import { departements } from './themes/departements';
import { STATES } from './themes/etats';
import { BONES } from './themes/os';
import { US_RIVERS } from './themes/fleuvesUs';
import { RIVS } from './themes/rivieres';

describe('tracés chargés à la demande', () => {
  it('garde le repère des données', () => {
    expect(FRANCE_MAP.size).toEqual({ w: france.w, h: france.h });
    expect(USA_MAP.size).toEqual({ w: usa.w, h: usa.h });
    expect(BODY_MAP.size).toEqual({ w: body.w, h: body.h });
  });

  it('renvoie toujours la même promesse pour une carte', () => {
    expect(loadGeo('france')).toBe(loadGeo('france'));
    expect(loadGeo('usa')).toBe(loadGeo('usa'));
    expect(loadGeo('usa')).not.toBe(loadGeo('france'));
  });

  it('contient un tracé par département métropolitain et par cours d’eau', async () => {
    const geo = await loadGeo('france');
    const metro = departements.items.filter((d) => !d.dom).map((d) => d.num).sort();
    expect(Object.keys(geo.areas).sort()).toEqual(metro);
    for (const r of RIVS) expect(geo.lines[r.key], r.key).toBeTruthy();
  });

  it('contient un tracé par État et par cours d’eau américain', async () => {
    const geo = await loadGeo('usa');
    expect(Object.keys(geo.areas).sort()).toEqual(STATES.map((s) => s.id).sort());
    expect(Object.keys(geo.lines).sort()).toEqual(US_RIVERS.map((r) => r.key).sort());
  });

  it('contient un tracé par os, et le décor des cartilages', async () => {
    const geo = await loadGeo('corps');
    expect(Object.keys(geo.areas).sort()).toEqual(BONES.map((b) => b.id).sort());
    expect(geo.decor).not.toBe('');
  });
});
