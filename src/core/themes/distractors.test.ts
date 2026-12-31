// Mauvais choix des QCM : aucun ne doit être une réponse que l'on accepterait en saisie, ni le cours d'eau de la question.
import { describe, expect, it } from 'vitest';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { es } from '../i18n/es';
import { it as ita } from '../i18n/it';
import { FR } from '../i18n/pack';
import { DEFAULT_OPTIONS } from '../options';
import { describeQuestion, evaluateTyped } from '../question';
import { seededRng } from '../random';
import type { AnyTheme, GameOptions } from '../types';
import { chansons } from './chansons';
import { makeCulture } from './culture';
import { destLabel, RIVS, rivieres } from './rivieres';

const OPTS: GameOptions = { ...DEFAULT_OPTIONS, style: 'qcm' };
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);

function choicesOf(theme: AnyTheme, itemId: string, kindId: string, seed: number, opts = OPTS): readonly string[] {
  const { input } = describeQuestion(theme, { itemId, kindId }, opts, seededRng(seed));
  if (input.kind !== 'choices') throw new Error('QCM attendu');
  return input.choices;
}

describe('mauvais choix des QCM', () => {
  it.each([FR, en, es, de, ita].map((p) => [p.locale, p] as const))('monnaie du Panama (%s) : une seule réponse juste parmi quatre', (_, pack) => {
    const theme = makeCulture(pack);
    for (const continent of ['all', 'Amérique du Nord'] as const) {
      for (const seed of SEEDS) {
        const choices = choicesOf(theme, 'pa', 'monnaie', seed, { ...OPTS, continent });
        expect(choices).toHaveLength(4);
        expect(choices.filter((c) => evaluateTyped(theme, { itemId: 'pa', kindId: 'monnaie' }, c)?.ok)).toHaveLength(1);
      }
    }
  });

  it.each([
    ['paroles-paroles', 'Dalida', 'il-venait-d-avoir-18-ans', 'Paroles, paroles'],
    ['tout-oublier', 'Angèle', 'ta-reine', 'Tout oublier'],
  ])('duo %s : %s seul n’est ni un mauvais choix, ni privé de cette chanson', (duo, artist, solo, title) => {
    const typed = (itemId: string, kindId: string, s: string) => evaluateTyped(chansons, { itemId, kindId }, s)?.ok;
    expect(typed(duo, 'auteur', artist)).toBe(true);
    expect(typed(solo, 'oeuvre', title)).toBe(true);
    const kinds = chansons.kinds;
    const wrong = (itemId: string, kindId: string) => {
      const answer = kinds[kindId]?.answer;
      const item = chansons.items.find((x) => x.id === itemId);
      if (answer?.kind !== 'text' || !item) throw new Error('réponse en texte attendue');
      return answer.pool(item, OPTS);
    };
    expect(wrong(duo, 'auteur')).not.toContain(artist);
    expect(wrong(solo, 'oeuvre')).not.toContain(title);
    // Dans l'autre sens, le duo reste un mauvais choix pour une chanson chantée seul.
    expect(typed(solo, 'auteur', artist)).toBe(true);
    expect(wrong(solo, 'auteur')).toContain(chansons.items.find((x) => x.id === duo)?.auteur);
  });

  it('aucun cours d’eau de France n’est proposé comme sa propre embouchure, et il reste quatre choix', () => {
    for (const r of RIVS) {
      for (const seed of SEEDS) {
        const choices = choicesOf(rivieres, r.id, 'rdest', seed);
        expect(choices, r.nom).toHaveLength(4);
        expect(choices, r.nom).toContain(destLabel(r));
        expect(choices, r.nom).not.toContain(r.label);
      }
    }
  });
});
