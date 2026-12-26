import { describe, expect, it } from 'vitest';
import de from '../../data/geo/villes-de.json';
import es from '../../data/geo/villes-es.json';
import fr from '../../data/geo/villes-fr.json';
import it_ from '../../data/geo/villes-it.json';
import uk from '../../data/geo/villes-uk.json';
import { CITY_MAPS, loadGeo } from '../geo';
import { canon } from '../normalize';
import { evaluateTyped, ficheOf } from '../question';
import { isEligible, kindOf } from '../queue';
import { namedAfterRegion, toCities } from './cities';
import type { GameOptions } from '../types';
import { villesDe, villesEs, villesFr, villesIt, villesUk, villesUs } from './villes';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };

const THEMES = [villesFr, villesEs, villesDe, villesIt, villesUk, villesUs] as const;
const prefixOf = (id: string) => `v${id.slice(-2)}`;

describe.each(THEMES.map((t) => [t.id, t] as const))('villes : %s', (_id, theme) => {
  const p = prefixOf(theme.id);

  it('a au moins 30 villes, chacune avec une région connue', () => {
    expect(theme.items.length).toBeGreaterThanOrEqual(30);
    const answer = kindOf(theme, `${p}reg`).answer;
    if (answer.kind !== 'text' || !theme.items[0]) throw new Error('réponse en texte attendue');
    const regions = answer.pool(theme.items[0], OPTS);
    expect(new Set(regions).size).toBe(regions.length);
    for (const c of theme.items) expect(regions, c.id).toContain(c.region);
    expect(new Set(theme.items.map((c) => canon(c.nom))).size).toBe(theme.items.length);
  });

  it('place chaque ville dans le repère de sa carte, et a un tracé par région', async () => {
    const geo = await loadGeo(theme.map.id);
    const { w, h } = theme.map.size;
    expect(Object.keys(geo.points).sort()).toEqual(theme.items.map((c) => c.id).sort());
    for (const c of theme.items) {
      const pt = geo.points[c.id];
      expect(pt, c.id).toBeDefined();
      if (!pt) continue;
      expect(pt.x, c.id).toBeGreaterThan(0);
      expect(pt.x, c.id).toBeLessThan(w);
      expect(pt.y, c.id).toBeGreaterThan(0);
      expect(pt.y, c.id).toBeLessThan(h);
    }
    if (theme !== villesUs) {
      const answer = kindOf(theme, `${p}reg`).answer;
      if (answer.kind !== 'text' || !theme.items[0]) throw new Error('réponse en texte attendue');
      expect(Object.keys(geo.areas).sort()).toEqual([...answer.pool(theme.items[0], OPTS)].sort());
    }
  });

  it('n’a qu’une seule capitale du pays', () => {
    expect(theme.items.filter((c) => c.statut === 'capitale')).toHaveLength(1);
  });

  it('accepte les noms locaux en saisie', () => {
    for (const c of theme.items) {
      for (const alt of c.alt) expect(evaluateTyped(theme, { itemId: c.id, kindId: `${p}nom` }, alt)?.ok, alt).toBe(true);
    }
  });

  it('montre la région et le statut sur la fiche', () => {
    const capital = theme.items.find((c) => c.statut === 'capitale');
    if (!capital) throw new Error('capitale attendue');
    const fiche = ficheOf(theme, capital.id);
    if (fiche.kind !== 'attributes') throw new Error('fiche attendue');
    expect(fiche.rows.map(({ label, value }) => ({ label, value }))).toEqual([
      { label: theme.review.columns[1], value: capital.region },
      { label: 'Statut', value: 'Capitale du pays' },
    ]);
    expect(fiche.rows[0]?.keepCase ?? false).toBe(theme === villesDe || theme === villesUs);
  });
});

describe('cartes des villes', () => {
  it('ont un repère conforme aux données', () => {
    const files = { 'villes-fr': fr, 'villes-es': es, 'villes-de': de, 'villes-it': it_, 'villes-uk': uk } as const;
    for (const [id, file] of Object.entries(files)) {
      expect(CITY_MAPS[id as keyof typeof files].size, id).toEqual({ w: file.w, h: file.h });
    }
  });
});

describe('question « ville → région »', () => {
  const kind = kindOf(villesDe, 'vdereg');

  it('écarte les villes qui portent le nom de leur région', () => {
    const skipped = villesDe.items.filter((c) => !isEligible(kind, c)).map((c) => c.id).sort();
    expect(skipped).toEqual(['berlin', 'breme', 'hambourg']);
    const es = villesEs.items.filter(namedAfterRegion).map((c) => c.id).sort();
    expect(es).toEqual(['madrid', 'murcie']);
    const us = villesUs.items.filter(namedAfterRegion).map((c) => c.id).sort();
    expect(us).toEqual(['new-york', 'oklahoma-city']);
  });

  it('ne confond pas une ville avec un mot de sa région', () => {
    expect(namedAfterRegion({ kind: 'ville', id: 'x', nom: 'Valence', alt: [], region: 'Communauté valencienne', lat: 0, lon: 0 })).toBe(false);
    expect(namedAfterRegion({ kind: 'ville', id: 'x', nom: 'Kansas City', alt: [], region: 'Missouri', lat: 0, lon: 0 })).toBe(false);
  });
});

describe('toCities', () => {
  it('trie les villes par nom et ignore un statut inconnu', () => {
    const items = toCities({
      regions: ['A'],
      villes: [
        { id: 'z', nom: 'Zurich', alt: [], region: 'A', statut: 'autre', lat: 1, lon: 2 },
        { id: 'e', nom: 'Évry', alt: [], region: 'A', statut: 'chef-lieu', lat: 1, lon: 2 },
      ],
    });
    expect(items.map((c) => c.id)).toEqual(['e', 'z']);
    expect(items[0]?.statut).toBe('chef-lieu');
    expect(items[1]?.statut).toBeUndefined();
  });
});
