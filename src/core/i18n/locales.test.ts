// Mécanique multilingue, éprouvée avec une fausse langue qui marque chaque texte traduit.
import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS } from '../options';
import { allBoards } from '../online/formats';
import { evaluateTyped, ficheOf, rightAnswer } from '../question';
import { isEligible, kindOf, modePool } from '../queue';
import { createRegistry, registry } from '../registry';
import { reviewRows } from '../review';
import { CHANCELIERS } from '../themes/chanceliers';
import { FILMS } from '../themes/cinema';
import { COUNTRIES } from '../themes/countries';
import { STATES } from '../themes/etats';
import { PRESIDENTS_US } from '../themes/presidentsUs';
import { ELEMENTS } from '../themes/tableau';
import type { Theme } from '../types';
import { initialLocale, loadPack, OFFERED } from './load';
import { resolveLocale } from './locale';
import { FR } from './pack';
import { MARK, pseudoPack } from './pseudoPack';

const other = createRegistry(pseudoPack);
const FRENCH_ONLY = ['dep', 'riv', 'presidents', 'rois', 'institutions', 'chanson'];
const pairs = other.list().map((t) => [t.id, t] as const);

describe('registre par langue', () => {
  it('garde le registre français tel quel, et le construit une seule fois', () => {
    expect(registry.list()).toHaveLength(21);
    expect(createRegistry(FR).list()).toEqual(registry.list());
    expect(createRegistry(FR).get('tableau')).toBe(registry.get('tableau'));
  });

  it('masque ailleurs les thèmes sur la France, dans le même ordre', () => {
    expect(other.list().map((t) => t.id)).toEqual(registry.list().map((t) => t.id).filter((id) => !FRENCH_ONLY.includes(id)));
    expect(other.categories().map((c) => c.id)).toEqual(['geo', 'histoire', 'sciences', 'culture']);
    for (const c of other.categories()) expect(c.label).toContain(MARK);
  });
});

describe('classements communs à toutes les langues', () => {
  it('ont les mêmes identifiants et les mêmes nombres de questions', () => {
    const french = registry.list().filter((t) => other.has(t.id));
    expect(allBoards(other.list())).toEqual(allBoards(french));
  });

  it.each(pairs)('%s pose les mêmes questions sur les mêmes items', (id, theme) => {
    const fr = registry.get(id);
    const byMode = (t: Theme) => t.modes.map((m) => [m.id, modePool(t, m, DEFAULT_OPTIONS).map((it) => it.id).sort()]);
    const byKind = (t: Theme) => Object.keys(t.kinds).map((k) => [k, modePool(t, { id: k, title: k, kinds: [k] }, DEFAULT_OPTIONS).map((it) => it.id).sort()]);
    expect(byMode(theme)).toEqual(byMode(fr));
    expect(byKind(theme)).toEqual(byKind(fr));
  });
});

/** Noms propres et codes, identiques dans toutes les langues. */
const UNTRANSLATED: ReadonlySet<string> = new Set([
  '—', 'Z', 'N°',
  ...ELEMENTS.map((e) => e.symbole), ...STATES.map((s) => s.code), ...COUNTRIES.map((c) => c.code),
  ...[...PRESIDENTS_US, ...CHANCELIERS].map((p) => p.nom),
  ...FILMS.flatMap((f) => [f.auteur, ...(f.acteurs ?? []), (f.acteurs ?? []).join(', ')]),
]);

function visibleTexts(theme: Theme): string[] {
  const { review: r } = theme;
  const map = theme.typology === 'geo-map' ? [theme.mapLabel, theme.credit, theme.map.whole.label, theme.map.whole.aria, theme.shortcut?.label, theme.shortcut?.aria] : [];
  const modes = theme.modes.flatMap((m) => [m.title, m.desc]);
  const kinds = Object.values(theme.kinds).flatMap((k) => [k.label, k.help, k.answer.kind === 'text' ? k.answer.placeholder : '']);
  const items = theme.items.flatMap((it) => {
    const f = ficheOf(theme, it.id);
    const fiche = f.kind === 'attributes' ? [f.title, ...f.rows.flatMap((x) => [x.label, x.value])]
      : f.kind === 'country' ? [f.nom, f.continent]
      : f.kind === 'element' ? [f.nom, f.familleLabel]
      : f.kind === 'leader' ? [f.tag, f.nom, ...f.details]
      : f.kind === 'riv' ? [f.title, f.dest, f.note] : [];
    const answers = Object.keys(theme.kinds)
      .filter((k) => kindOf(theme, k).answer.kind === 'text' && isEligible(kindOf(theme, k), it))
      .map((kindId) => rightAnswer(theme, { itemId: it.id, kindId }));
    return [...fiche, ...answers];
  });
  const cells = reviewRows(theme).flatMap((row) => row.cells.map((c) => c.text));
  return [theme.title, theme.tab, theme.intro, r.title, r.placeholder, r.cardDesc, r.hint, ...r.columns, ...map, ...modes, ...kinds, ...items, ...cells]
    .filter((s): s is string => Boolean(s));
}

describe('aucun texte français oublié', () => {
  it.each(pairs)('%s', (_id, theme) => {
    const left = visibleTexts(theme).filter((s) => !s.includes(MARK) && !UNTRANSLATED.has(s) && !/^\d+$/.test(s));
    expect([...new Set(left)]).toEqual([]);
  });
});

describe('réponses tapées', () => {
  const typed = (id: string, itemId: string, kindId: string, s: string) => evaluateTyped(other.get(id), { itemId, kindId }, s)?.ok;

  it('accepte le nom traduit et le nom français, et rien d’autre', () => {
    expect(typed('tableau', '26', 'mute', 'fer xq')).toBe(true);
    expect(typed('tableau', '26', 'mute', 'Fer')).toBe(true);
    expect(typed('tableau', '26', 'mute', 'Cuivre')).toBe(false);
    // L'article ignoré est celui de la langue du thème.
    expect(typed('tableau', '26', 'mute', 'the fer xq')).toBe(true);
    expect(typed('tableau', '26', 'mute', 'le fer xq')).toBe(false);
    expect(typed('villes-de', 'cologne', 'vdereg', 'Rhénanie-du-Nord-Westphalie')).toBe(true);
    expect(typed('fleuvesus', 'missouri', 'fudest', 'Mississippi')).toBe(true);
    expect(typed('fleuvesus', 'mississippi', 'fudest', 'golfe du Mexique')).toBe(true);
  });
});

describe('choix de la langue', () => {
  it('prend la première langue proposée, sinon le français', () => {
    expect(resolveLocale(['pt-BR', 'en-GB', 'de'], ['fr', 'en', 'de'])).toBe('en');
    expect(resolveLocale(['EN_us'], ['fr', 'en'])).toBe('en');
    expect(resolveLocale(['it'], ['fr', 'en'])).toBe('fr');
    expect(resolveLocale([], ['fr', 'en'])).toBe('fr');
  });

  it('suit l’adresse, puis le choix mémorisé, puis le navigateur', () => {
    const ready = ['fr', 'en', 'de'] as const;
    const offered = ['fr', 'en'] as const;
    const at = (forced: string | null, stored: string | null, browser: readonly string[]) => initialLocale({ forced, stored, browser }, ready, offered);
    expect(at('de', 'en', ['fr'])).toBe('de');
    expect(at('it', 'en', ['fr'])).toBe('en');
    expect(at(null, 'fr', ['en'])).toBe('fr');
    expect(at(null, null, ['en-US', 'fr'])).toBe('en');
    // Une langue pas encore proposée ne s'ouvre ni par le navigateur, ni par un ancien choix.
    expect(at(null, 'de', ['de'])).toBe('fr');
  });

  it.each(OFFERED)('%s, proposée aux joueurs, a tous ses thèmes', async (locale) => {
    const pack = await loadPack(locale);
    expect(pack.locale).toBe(locale);
    const expected = locale === 'fr' ? registry : other;
    expect(createRegistry(pack).list().map((t) => t.id)).toEqual(expected.list().map((t) => t.id));
  });

  it('ouvre l’anglais, l’espagnol, l’allemand et l’italien selon le navigateur, et garde le français sinon', () => {
    const at = (stored: string | null, browser: readonly string[]) => initialLocale({ forced: null, stored, browser });
    expect(at(null, ['en-GB'])).toBe('en');
    expect(at(null, ['fr-FR', 'en'])).toBe('fr');
    expect(at('fr', ['en-US'])).toBe('fr');
    expect(at(null, ['es-MX', 'en'])).toBe('es');
    expect(at(null, ['de-AT'])).toBe('de');
    expect(at(null, ['it-CH'])).toBe('it');
    expect(at(null, ['pt'])).toBe('fr');
  });

  it('charge chaque langue traduite', async () => {
    await expect(loadPack('fr')).resolves.toBe(FR);
    expect((await loadPack('it')).locale).toBe('it');
    expect((await loadPack('en')).locale).toBe('en');
    expect((await loadPack('es')).locale).toBe('es');
    expect((await loadPack('de')).locale).toBe('de');
  });
});
