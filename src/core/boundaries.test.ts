// Garde-fou de la règle 2 : core/ ne dépend ni de React, ni du DOM, ni de ui/ ou styles/.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const CORE = join(process.cwd(), 'src', 'core');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.tsx?$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [p] : [];
  });
}

const FORBIDDEN: readonly [string, RegExp][] = [
  ['react', /from\s+['"]react/],
  ['ui/', /from\s+['"][^'"]*\/ui\//],
  ['styles/', /from\s+['"][^'"]*\/styles\//],
  ['CSS', /\.css['"]/],
  ['document', /\bdocument\./],
  ['window', /\bwindow\./],
  ['localStorage', /\blocalStorage\b/],
  ['HTMLElement', /\bHTMLElement\b/],
  ['matchMedia', /\bmatchMedia\b/],
];

describe('frontière core/', () => {
  const files = sourceFiles(CORE);

  it('trouve les modules de core/', () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files.map((f) => [f.slice(CORE.length + 1), f]))('%s respecte la règle 2', (_name, file) => {
    // Les commentaires peuvent citer ces noms : seul le code compte.
    const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const [label, re] of FORBIDDEN) expect(re.test(code), `${label} interdit`).toBe(false);
  });

  it('ne contient aucun .tsx', () => {
    expect(files.some((f) => f.endsWith('.tsx'))).toBe(false);
  });
});
