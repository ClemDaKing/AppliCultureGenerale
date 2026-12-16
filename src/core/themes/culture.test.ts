import { describe, expect, it } from 'vitest';
import { describeQuestion, evaluateTyped, ficheOf } from '../question';
import { buildQueue } from '../queue';
import { seededRng } from '../random';
import type { GameOptions } from '../types';
import { culture } from './culture';
import { COUNTRIES } from './drapeaux';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const byName = (nom: string) => {
  const c = COUNTRIES.find((x) => x.nom === nom);
  if (!c) throw new Error(nom);
  return c;
};

describe('données de culture générale', () => {
  it('donne une capitale et une monnaie à chaque pays', () => {
    for (const c of COUNTRIES) {
      expect(c.capitale.trim(), c.nom).not.toBe('');
      expect(c.monnaie.trim(), c.nom).not.toBe('');
    }
  });

  it('compte les 26 pays qui utilisent l’euro', () => {
    expect(COUNTRIES.filter((c) => c.monnaie === 'euro')).toHaveLength(26);
    expect(byName('Bulgarie').monnaie).toBe('euro');
    expect(byName('Suisse').monnaie).toBe('franc suisse');
  });

  it('a des capitales uniques', () => {
    expect(new Set(COUNTRIES.map((c) => c.capitale)).size).toBe(COUNTRIES.length);
  });
});

describe('thème Culture générale', () => {
  it('tire des distracteurs uniques du même continent', () => {
    const fr = byName('France');
    const v = describeQuestion(culture, { itemId: fr.id, kindId: 'monnaie' }, OPTS, seededRng(3));
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    expect(v.input.choices).toContain('euro');
    expect(new Set(v.input.choices).size).toBe(v.input.choices.length);
    const europe = new Set(COUNTRIES.filter((c) => c.continent === 'Europe').map((c) => c.monnaie));
    for (const m of v.input.choices) expect(europe.has(m), m).toBe(true);
  });

  it('propose les continents comme choix', () => {
    const v = describeQuestion(culture, { itemId: byName('Pérou').id, kindId: 'continent' }, OPTS, seededRng(5));
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    expect(v.input.choices).toHaveLength(4);
    expect(v.input.choices).toContain('Amérique du Sud');
  });

  it('accepte les autres graphies et tolère une faute', () => {
    const e = (nom: string, kindId: string) => ({ itemId: byName(nom).id, kindId });
    expect(evaluateTyped(culture, e('Pologne', 'monnaie'), 'zloty')?.ok).toBe(true);
    expect(evaluateTyped(culture, e('Chine', 'capitale'), 'Beijing')?.ok).toBe(true);
    expect(evaluateTyped(culture, e('Bolivie', 'capitale'), 'La Paz')?.ok).toBe(true);
    expect(evaluateTyped(culture, e('Canada', 'pays'), 'canada')?.ok).toBe(true);
    expect(evaluateTyped(culture, e('Japon', 'capitale'), 'Tokio')?.note).toEqual({ kind: 'spelling', right: 'Tokyo' });
    expect(evaluateTyped(culture, e('Pérou', 'continent'), 'amerique du sud')?.ok).toBe(true);
  });

  it('limite la partie au continent choisi', () => {
    const mode = culture.modes.find((m) => m.id === 'cgmelange');
    if (!mode) throw new Error('cgmelange');
    expect(buildQueue(culture, mode, { ...OPTS, continent: 'Océanie' }, seededRng(1))).toHaveLength(14);
  });

  it('ne demande pas le pays d’une capitale qui porte son nom', () => {
    const mode = culture.modes.find((m) => m.id === 'cgpays');
    if (!mode) throw new Error('cgpays');
    const ids = buildQueue(culture, mode, OPTS, seededRng(2)).map((e) => e.itemId);
    for (const nom of ['Monaco', 'Djibouti', 'Singapour', 'Luxembourg']) expect(ids).not.toContain(byName(nom).id);
    expect(ids).toContain(byName('Canada').id);
  });

  it('donne une fiche faite des attributs', () => {
    expect(ficheOf(culture, byName('France').id)).toEqual({
      kind: 'attributes', title: 'France',
      rows: [{ label: 'Capitale', value: 'Paris' }, { label: 'Monnaie', value: 'euro' }, { label: 'Continent', value: 'Europe' }],
    });
  });

  it('précise le statut contesté de Jérusalem sans changer la réponse attendue', () => {
    for (const [nom, capitale] of [['Israël', 'Jérusalem'], ['Palestine', 'Jérusalem-Est']] as const) {
      const c = byName(nom);
      const fiche = ficheOf(culture, c.id);
      if (fiche.kind !== 'attributes') throw new Error('fiche attendue');
      expect(fiche.rows[0]).toEqual({ label: 'Capitale', value: `${capitale} (statut contesté)` });
      expect(evaluateTyped(culture, { itemId: c.id, kindId: 'capitale' }, capitale)?.ok).toBe(true);
    }
    expect(COUNTRIES.filter((c) => c.capitaleNote).map((c) => c.nom).sort()).toEqual(['Israël', 'Palestine']);
  });
});
