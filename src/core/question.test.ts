import { describe, expect, it } from 'vitest';
import { describeQuestion, evaluateChoice, evaluateClick, evaluateTyped, rightAnswer } from './question';
import { seededRng } from './random';
import { departements } from './themes/departements';
import { rivieres } from './themes/rivieres';
import type { GameOptions } from './types';

const QCM: GameOptions = { count: 10, style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const TYPE: GameOptions = { ...QCM, style: 'type' };

describe('describeQuestion', () => {
  it('prépare un QCM de 4 choix contenant la bonne réponse', () => {
    const v = describeQuestion(departements, { itemId: '09', kindId: 'num2nom' }, QCM, seededRng(1));
    expect(v.label).toBe('Quel département porte ce numéro ?');
    expect(v.subject).toEqual({ kind: 'plate', num: '09' });
    expect(v.map).toBe('none');
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    expect(v.input.choices).toHaveLength(4);
    expect(v.input.choices).toContain('Ariège');
  });

  it('prépare une saisie avec l’indication du prototype', () => {
    const v = describeQuestion(departements, { itemId: '09', kindId: 'nom2num' }, TYPE, seededRng(1));
    expect(v.input).toEqual({ kind: 'typed', placeholder: 'Ex. : 09 ou 2A' });
  });

  it('prépare un clic sur la carte, quel que soit le style', () => {
    const v = describeQuestion(rivieres, { itemId: 'loire', kindId: 'rmap' }, QCM, seededRng(1));
    expect(v.input).toEqual({ kind: 'click' });
    expect(v.map).toBe('show');
    expect(v.subject).toEqual({ kind: 'text', text: 'la Loire' });
  });

  it('allume le cours d’eau à nommer, sans sujet', () => {
    const v = describeQuestion(rivieres, { itemId: 'loire', kindId: 'rname' }, QCM, seededRng(1));
    expect(v.map).toBe('lit');
    expect(v.subject).toEqual({ kind: 'none' });
  });

  it('tire les distracteurs des 5 grands fleuves si l’option est choisie', () => {
    const v = describeQuestion(rivieres, { itemId: 'loire', kindId: 'rname' }, { ...QCM, grands: true }, seededRng(2));
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    for (const c of v.input.choices) expect(['la Loire', 'la Seine', 'le Rhône', 'la Garonne', 'le Rhin']).toContain(c);
  });
});

describe('évaluation', () => {
  it('QCM : juste seulement si identique', () => {
    const e = { itemId: '09', kindId: 'nom2pref' };
    expect(rightAnswer(departements, e)).toBe('Foix');
    expect(evaluateChoice(departements, e, 'Foix')).toEqual({ ok: true, given: 'Foix', note: null });
    expect(evaluateChoice(departements, e, 'Laon').ok).toBe(false);
  });

  it('saisie : vide → null, presque juste → juste avec avertissement', () => {
    const e = { itemId: '33', kindId: 'nom2pref' };
    expect(evaluateTyped(departements, e, '  ')).toBeNull();
    expect(evaluateTyped(departements, e, 'Bordaux')).toEqual({
      ok: true, given: 'Bordaux', note: { kind: 'spelling', right: 'Bordeaux' },
    });
    expect(evaluateTyped(departements, e, 'Lyon')).toEqual({
      ok: false, given: 'Lyon', note: { kind: 'wrote', given: 'Lyon' },
    });
  });

  it('saisie : accepte les autres graphies et les numéros exacts', () => {
    expect(evaluateTyped(departements, { itemId: '95', kindId: 'nom2pref' }, 'Cergy')?.ok).toBe(true);
    expect(evaluateTyped(departements, { itemId: '09', kindId: 'nom2num' }, '9')?.ok).toBe(true);
    expect(evaluateTyped(departements, { itemId: '09', kindId: 'nom2num' }, '08')?.ok).toBe(false);
  });

  it('saisie : accepte « atlantique » pour la Loire', () => {
    expect(evaluateTyped(rivieres, { itemId: 'loire', kindId: 'rdest' }, 'atlantique')?.ok).toBe(true);
  });

  it('clic : juste, ou faux avec le nom de l’item cliqué', () => {
    const e = { itemId: '75', kindId: 'map' };
    expect(evaluateClick(departements, e, '75')).toEqual({ ok: true, given: '', note: null });
    expect(evaluateClick(departements, e, '92')).toEqual({
      ok: false, given: 'Hauts-de-Seine', note: { kind: 'clicked', pickedId: '92', name: 'Hauts-de-Seine' },
    });
    expect(evaluateClick(rivieres, { itemId: 'loire', kindId: 'rmap' }, 'cher')?.given).toBe('le Cher');
  });

  it('clic : ignoré si la question ne se répond pas sur la carte', () => {
    expect(evaluateClick(departements, { itemId: '75', kindId: 'num2nom' }, '75')).toBeNull();
  });

  it('refuse une saisie sur une question à clic', () => {
    expect(() => evaluateTyped(departements, { itemId: '75', kindId: 'map' }, 'Paris')).toThrow();
  });
});
