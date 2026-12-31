import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Icon {
  readonly src: string;
  readonly sizes: string;
  readonly purpose: string;
}
const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as {
  readonly id: string;
  readonly start_url: string;
  readonly scope: string;
  readonly background_color: string;
  readonly theme_color: string;
  readonly icons: readonly Icon[];
};
const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const token = (name: string) => new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`).exec(tokens)?.[1];

/** Largeur et hauteur d'un PNG, lues dans son en-tête. */
function pngSize(path: string): string {
  const b = readFileSync(path);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}

describe('manifeste de l’appli installable', () => {
  it('suit les couleurs des tokens (fond du thème clair)', () => {
    expect(manifest.background_color).toBe(token('bg'));
    expect(manifest.theme_color).toBe(token('bg'));
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain(`content="${token('bg')}" media="(prefers-color-scheme: light)"`);
  });

  it('reste relatif, pour fonctionner dans le sous-dossier de GitHub Pages', () => {
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
  });

  it('garde l’identité des applis déjà installées : l’adresse complète de départ', () => {
    // `id` se lit depuis la racine du domaine, et non depuis le manifeste.
    const base = /'(\/[^']+\/)' : '\/'/.exec(readFileSync('vite.config.ts', 'utf8'))?.[1];
    expect(manifest.id).toBe(base);
  });

  it('a des icônes 192 et 512, dont une « maskable », aux bonnes dimensions', () => {
    for (const icon of manifest.icons) {
      const path = `public/${icon.src}`;
      expect(existsSync(path), path).toBe(true);
      expect(pngSize(path), path).toBe(icon.sizes);
    }
    expect(manifest.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });
});
