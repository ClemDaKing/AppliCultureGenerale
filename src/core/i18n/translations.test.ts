// Contrôles d'une vraie traduction : rien d'oublié en français, aucune réponse ambiguë.
import { describe, expect, it } from 'vitest';
import { allBoards } from '../online/formats';
import { evaluateTyped, rightAnswer } from '../question';
import { isEligible, kindOf } from '../queue';
import { createRegistry, registry } from '../registry';
import type { Theme } from '../types';
import { en } from './en';
import { FR, type LocalePack } from './pack';

const PACKS: readonly (readonly [string, LocalePack])[] = [['en', en]];

/** Tous les textes d'un dictionnaire, avec leur chemin. Les phrases à compléter reçoivent des valeurs neutres. */
function leaves(x: unknown, path = ''): [string, string][] {
  if (typeof x === 'string') return [[path, x]];
  if (typeof x === 'function') {
    const args = Array.from({ length: Math.max(x.length, 1) }, () => 7);
    try {
      return leaves((x as (...a: readonly unknown[]) => unknown)(...args), `${path}()`);
    } catch {
      return []; // Attend autre chose qu'une valeur simple : couvert par les écrans rendus.
    }
  }
  if (typeof x !== 'object' || x === null) return [];
  return Object.entries(x).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

/** Textes identiques en français et dans la langue, relus un par un. */
const SAME: Readonly<Record<string, readonly string[]>> = {
  en: [
    '7 questions', 'Austin', 'Brandt', 'Canada', 'Code', 'Continent', 'Culture', 'Europe', 'Films', 'France', 'Hitchcock',
    'Institutions', 'Kennedy', 'Kohl', 'Lincoln', 'Merkel', 'Obama', 'Ottawa', 'Question', 'Schmidt', 'TX', 'Table d’écolier',
    'Texas', 'Titanic', 'Trump', 'Type', 'actinide', 'lanthanide', 'yen',
  ],
};

describe.each(PACKS)('traduction %s', (locale, pack) => {
  it('ne garde aucun texte français', () => {
    const { texts, engine, ui } = pack;
    const french = new Map(leaves({ texts: FR.texts, engine: FR.engine, ui: FR.ui }));
    const all = leaves({ texts, engine, ui });
    expect(all.length).toBeGreaterThan(400);
    const kept = all.filter(([path, s]) => french.get(path) === s && /\p{L}{2}/u.test(s) && !SAME[locale]?.includes(s));
    expect(kept).toEqual([]);
  });

  it('n’utilise pas la ponctuation française', () => {
    const { texts, engine, ui } = pack;
    expect(leaves({ texts, engine, ui }).filter(([, s]) => /[«»\u00a0\u202f]| [:;!?]/.test(s))).toEqual([]);
  });

  const themes = createRegistry(pack).list();

  it('garde les classements du français', () => {
    expect(allBoards(themes)).toEqual(allBoards(themes.map((t) => registry.get(t.id))));
  });

  /** Réponses d'un autre item acceptées à tort (« Cerium » pour « Curium »), par identifiant : la tolérance d'orthographe est voulue. */
  function confusions(theme: Theme): string[] {
    return Object.keys(theme.kinds).filter((k) => kindOf(theme, k).answer.kind === 'text').flatMap((kindId) => {
      const items = theme.items.filter((it) => isEligible(kindOf(theme, kindId), it));
      const rights = items.map((it) => rightAnswer(theme, { itemId: it.id, kindId }));
      return items.flatMap((it, i) => rights
        .filter((r) => r !== rights[i] && evaluateTyped(theme, { itemId: it.id, kindId }, r)?.ok)
        .map((r) => `${kindId} : ${items[rights.indexOf(r)]?.id} accepté pour ${it.id}`));
    });
  }

  it.each(themes.map((t) => [t.id, t] as const))('%s : aucune confusion absente du français', (id, theme) => {
    const french = new Set(confusions(registry.get(id)));
    expect(confusions(theme).filter((c) => !french.has(c))).toEqual([]);
  });
});

describe('éléments en anglais', () => {
  const theme = createRegistry(en).get('tableau');
  const ok = (z: string, s: string) => evaluateTyped(theme, { itemId: z, kindId: 'mute' }, s)?.ok;

  it('accepte les deux orthographes et le nom français', () => {
    for (const s of ['Aluminium', 'aluminum', 'the aluminium']) expect(ok('13', s)).toBe(true);
    for (const s of ['Sulfur', 'Sulphur', 'Soufre']) expect(ok('16', s)).toBe(true);
    for (const s of ['Caesium', 'Cesium']) expect(ok('55', s)).toBe(true);
    for (const s of ['Tungsten', 'Wolfram']) expect(ok('74', s)).toBe(true);
    expect(ok('26', 'Copper')).toBe(false);
  });
});
