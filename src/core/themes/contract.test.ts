// Contrat commun : chaque thème du registre doit fonctionner avec le moteur générique, sans cas particulier.
import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { de } from '../i18n/de';
import { es } from '../i18n/es';
import { it as ita } from '../i18n/it';
import { FR } from '../i18n/pack';
import { pseudoPack } from '../i18n/pseudoPack';
import { canonFor } from '../normalize';
import { describeQuestion, evaluateChoice, evaluateClick, evaluateTyped, ficheOf, rightAnswer } from '../question';
import { buildQueue, isEligible, kindOf } from '../queue';
import { seededRng } from '../random';
import { createRegistry } from '../registry';
import { matchesSearch, reviewNote, reviewRows } from '../review';
import type { GameOptions } from '../types';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const TYPED: GameOptions = { ...OPTS, style: 'type' };

const PACKS = [['fr', FR], ['en', en], ['es', es], ['de', de], ['it', ita], ['fausse langue', pseudoPack]] as const;
const THEMES = PACKS.flatMap(([name, pack]) => createRegistry(pack).list().map((t) => [t.id, name, pack.locale, t] as const));

describe.each(THEMES)('thème %s (%s)', (_id, _name, locale, theme) => {
  it('a des textes d’accueil et de révision non vides', () => {
    for (const s of [theme.title, theme.tab, theme.intro, theme.review.title, theme.review.placeholder, theme.review.cardDesc, theme.review.hint]) {
      expect(s.trim()).not.toBe('');
    }
    expect(theme.items.length).toBeGreaterThan(0);
    expect(new Set(theme.items.map((it) => it.id)).size).toBe(theme.items.length);
  });

  it('pose chaque question de chaque item et accepte la bonne réponse', () => {
    const rng = seededRng(7);
    for (const kindId of Object.keys(theme.kinds)) {
      const kind = kindOf(theme, kindId);
      for (const it of theme.items.filter((x) => isEligible(kind, x))) {
        const entry = { itemId: it.id, kindId };
        const view = describeQuestion(theme, entry, OPTS, rng);
        expect(view.label.trim()).not.toBe('');
        if (view.input.kind === 'click') {
          expect(evaluateClick(theme, entry, it.id)?.ok).toBe(true);
          continue;
        }
        if (view.input.kind !== 'choices') throw new Error(`QCM attendu : ${kindId}`);
        const right = rightAnswer(theme, entry);
        expect(view.input.choices, `${kindId} ${it.id}`).toContain(right);
        expect(new Set(view.input.choices).size).toBe(view.input.choices.length);
        expect(evaluateChoice(theme, entry, right).ok).toBe(true);
        if (kind.answer.kind === 'text') {
          expect(describeQuestion(theme, entry, TYPED, rng).input.kind).toBe('typed');
          expect(evaluateTyped(theme, entry, right)?.ok, `${kindId} ${it.id} « ${right} »`).toBe(true);
        }
      }
    }
  });

  it('a des modes jouables qui ne citent que des types de question connus', () => {
    for (const mode of theme.modes) {
      const queue = buildQueue(theme, mode, OPTS, seededRng(3));
      expect(queue.length, mode.id).toBeGreaterThan(0);
      for (const e of queue) expect(mode.kinds).toContain(e.kindId);
    }
  });

  it('ne masque le nombre de questions que s’il tient dans une partie de 10', () => {
    if (!theme.settings.includes('count')) expect(theme.pool(OPTS).length).toBeLessThanOrEqual(10);
  });

  it('construit la révision à partir de sa définition', () => {
    const rows = reviewRows(theme);
    expect(rows).toHaveLength(theme.items.length);
    for (const r of rows) {
      expect(r.cells).toHaveLength(theme.review.columns.length);
      expect(() => ficheOf(theme, r.id)).not.toThrow();
      expect(() => reviewNote(theme, r.id)).not.toThrow();
    }
    // Chaque item se retrouve en cherchant le texte de sa première colonne non numérique.
    for (const r of rows) {
      const cell = r.cells.find((c) => c.style === 'plain' || c.style === 'strong');
      if (cell && canonFor(locale)(cell.text)) expect(matchesSearch(r, cell.text, locale), `${r.id} « ${cell.text} »`).toBe(true);
    }
  });
});
