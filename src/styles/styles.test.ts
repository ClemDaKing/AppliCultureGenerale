// Règle 4 : les feuilles de src/styles/ reprennent le CSS du prototype à l'identique.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const STYLES = join(ROOT, 'src', 'styles');
/** Feuilles reprises du prototype, dans l'ordre de la cascade. */
const SHEETS = ['tokens', 'base', 'home', 'map', 'quiz', 'end', 'review'];
/** Feuilles ajoutées pour les nouvelles typologies, importées après. */
const EXTRA = ['flags', 'matrix', 'timeline', 'attribute', 'tabs', 'categories', 'geo', 'points', 'account', 'boards', 'compact', 'hub', 'touch'];

/** Règles CSS (une par ligne), sans commentaires, enveloppes @media ni accolades seules. */
function rules(css: string): string[] {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && l !== '}' && !l.startsWith('@media') && !l.startsWith('@import'));
}

/** Découpe une règle à sélecteurs multiples en une règle par sélecteur. */
function splitSelectors(rule: string): string[] {
  const m = /^([^{]+)\{(.*)$/.exec(rule);
  if (!m || !m[1] || m[2] === undefined || m[1].trimStart().startsWith(':root')) return [rule];
  const body = m[2];
  return m[1].split(',').map((s) => `${s.trim()} {${body}`);
}

const legacyHtml = readFileSync(join(ROOT, 'legacy', 'index.html'), 'utf8');
const legacyCss = /<style>([\s\S]*?)<\/style>/.exec(legacyHtml)?.[1] ?? '';
const sheetCss = SHEETS.map((s) => readFileSync(join(STYLES, `${s}.css`), 'utf8'));
const extraCss = EXTRA.map((s) => readFileSync(join(STYLES, `${s}.css`), 'utf8'));

describe('styles du prototype', () => {
  it('reprennent chaque règle du prototype, une seule fois, sans en ajouter', () => {
    const norm = (css: string[]) => css.flatMap(rules).flatMap(splitSelectors).sort();
    expect(norm(sheetCss)).toEqual(norm([legacyCss]));
  });

  it('gardent les @media du prototype (820 px, 480 px, mouvement réduit, mode sombre)', () => {
    const all = sheetCss.join('\n');
    for (const q of ['(max-width: 820px)', '(max-width: 480px)', '(prefers-reduced-motion: reduce)', '(prefers-color-scheme: dark)']) {
      expect(all).toContain(`@media ${q}`);
    }
  });

  it('n’introduisent aucune couleur absente du prototype', () => {
    const colors = (css: string) => new Set(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []);
    const legacy = colors(legacyCss);
    for (const c of colors(sheetCss.join('\n'))) expect(legacy.has(c), c).toBe(true);
  });

  it('n’écrivent aucune couleur en dur dans les feuilles ajoutées (jetons seulement)', () => {
    for (const css of extraCss) {
      expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    }
  });

  it('sont toutes importées par index.css, dans l’ordre de la cascade', () => {
    const index = readFileSync(join(STYLES, 'index.css'), 'utf8');
    const imported = [...index.matchAll(/@import '\.\/(\w+)\.css';/g)].map((m) => m[1]);
    expect(imported).toEqual([...SHEETS, ...EXTRA]);
  });

  it('font chacune moins de 200 lignes', () => {
    for (const f of readdirSync(STYLES).filter((n) => n.endsWith('.css'))) {
      const n = readFileSync(join(STYLES, f), 'utf8').split('\n').length;
      expect(n, f).toBeLessThan(200);
    }
  });
});
