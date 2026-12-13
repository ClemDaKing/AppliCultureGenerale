// Test d'intégrité des données extraites de legacy/index.html.
// Reprend en Vitest le contrôle fait par scripts/extract_legacy_data.py.
import { describe, expect, it } from 'vitest';
import franceDeps from './geo/france-deps.json';
import riverPaths from './geo/rivers.json';
import departements from './themes/departements.json';
import rivieres from './themes/rivieres.json';

const OUTRE_MER = ['971', '972', '973', '974', '976'];

describe('carte des départements', () => {
  it('a les dimensions du prototype', () => {
    expect(franceDeps.w).toBe(1000);
    expect(franceDeps.h).toBe(963);
  });

  it('contient 96 tracés non vides', () => {
    const paths = Object.values(franceDeps.paths);
    expect(paths).toHaveLength(96);
    for (const d of paths) expect(d.length).toBeGreaterThan(0);
  });
});

describe('départements', () => {
  it('contient 101 entrées complètes', () => {
    expect(departements).toHaveLength(101);
    for (const dep of departements) {
      expect(dep.num).not.toBe('');
      expect(dep.nom).not.toBe('');
      expect(dep.pref).not.toBe('');
      expect(Array.isArray(dep.alt)).toBe(true);
    }
  });

  it('a des numéros uniques', () => {
    const nums = departements.map((d) => d.num);
    expect(new Set(nums).size).toBe(nums.length);
  });

  it('donne un tracé à chaque département métropolitain, et seulement à eux', () => {
    const paths: Readonly<Record<string, string>> = franceDeps.paths;
    for (const dep of departements) {
      const isOutreMer = OUTRE_MER.includes(dep.num);
      expect(dep.num in paths, dep.num).toBe(!isOutreMer);
    }
  });
});

describe('cours d’eau', () => {
  const keys = new Set(rivieres.rivers.map((r) => r.key));

  it('contient 49 cours d’eau aux clés uniques', () => {
    expect(rivieres.rivers).toHaveLength(49);
    expect(keys.size).toBe(49);
  });

  it('contient 49 tracés, un par cours d’eau', () => {
    const paths: Readonly<Record<string, string>> = riverPaths;
    expect(Object.keys(paths)).toHaveLength(49);
    for (const key of keys) expect(paths[key], key).toBeTruthy();
  });

  it('donne à chaque cours d’eau une destination valide (mer ou autre cours d’eau)', () => {
    for (const r of rivieres.rivers) {
      const valid = r.dest in rivieres.seas || keys.has(r.dest);
      expect(valid, `${r.key} → ${r.dest}`).toBe(true);
    }
  });

  it('liste les 5 grands fleuves', () => {
    expect(rivieres.grands).toEqual(['loire', 'seine', 'rhone', 'garonne', 'rhin']);
    for (const g of rivieres.grands) expect(keys.has(g)).toBe(true);
  });
});
