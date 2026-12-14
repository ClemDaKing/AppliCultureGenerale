import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { precacheList, serviceWorkerSource } from './precache';

describe('service worker généré au build', () => {
  const files = ['index.html', 'assets\\index-abc.js', 'assets/index-abc.js.map', 'sw.js', 'flags/fr.svg'];

  it('met en cache tous les fichiers, sauf lui-même et les cartes de source', () => {
    expect(precacheList(files)).toEqual(['./', 'assets/index-abc.js', 'flags/fr.svg', 'index.html']);
  });

  it('complète le vrai modèle avec la version et la liste', () => {
    const template = readFileSync('src/pwa/sw.js', 'utf8');
    const sw = serviceWorkerSource(template, files, 'v123');
    expect(sw).toContain("const VERSION = 'v123';");
    expect(sw).toContain('const PRECACHE = ["./","assets/index-abc.js","flags/fr.svg","index.html"];');
    expect(sw).not.toMatch(/__VERSION__|__PRECACHE__/);
  });

  it('refuse un modèle sans emplacements', () => {
    expect(() => serviceWorkerSource('rien', files, 'v1')).toThrow();
  });
});
