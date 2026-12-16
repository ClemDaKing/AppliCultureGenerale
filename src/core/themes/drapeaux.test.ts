import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { describeQuestion, evaluateChoice, evaluateTyped, ficheOf, rightAnswer } from '../question';
import { buildQueue } from '../queue';
import { seededRng } from '../random';
import type { GameOptions } from '../types';
import { CONTINENTS, COUNTRIES, countryPool, drapeaux } from './drapeaux';

const OPTS: GameOptions = { count: 10, style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const continentOf = (code: string) => COUNTRIES.find((c) => c.code === code)?.continent;

describe('données des pays', () => {
  it('compte les 193 membres de l’ONU, le Vatican et la Palestine', () => {
    expect(COUNTRIES).toHaveLength(195);
    expect(COUNTRIES.map((c) => c.code)).toEqual(expect.arrayContaining(['fr', 'va', 'ps']));
  });

  it('a des codes ISO uniques de deux lettres minuscules', () => {
    const codes = COUNTRIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of codes) expect(c).toMatch(/^[a-z]{2}$/);
  });

  it('a des noms uniques, une capitale et un continent connu', () => {
    expect(new Set(COUNTRIES.map((c) => c.nom)).size).toBe(195);
    for (const c of COUNTRIES) {
      expect(c.capitale, c.code).not.toBe('');
      expect(CONTINENTS).toContain(c.continent);
    }
  });

  it('a un drapeau copié dans public/flags pour chaque pays', () => {
    for (const c of COUNTRIES) expect(existsSync(join(process.cwd(), 'public', 'flags', `${c.code}.svg`)), c.code).toBe(true);
  });
});

describe('thème Drapeaux', () => {
  it('filtre par continent', () => {
    expect(countryPool(OPTS)).toHaveLength(195);
    const europe = countryPool({ ...OPTS, continent: 'Europe' });
    expect(europe).toHaveLength(45);
    expect(europe.every((c) => c.continent === 'Europe')).toBe(true);
  });

  it('montre un drapeau et propose des pays du même continent', () => {
    const v = describeQuestion(drapeaux, { itemId: 'pe', kindId: 'flag2name' }, OPTS, seededRng(1));
    expect(v.subject).toEqual({ kind: 'flag', code: 'pe' });
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    expect(v.input.display).toBe('text');
    expect(v.input.choices).toContain('Pérou');
    const sud = COUNTRIES.filter((c) => c.continent === 'Amérique du Sud').map((c) => c.nom);
    for (const c of v.input.choices) expect(sud).toContain(c);
  });

  it('propose toujours des drapeaux à choisir pour « pays → drapeau », même en mode saisie', () => {
    const v = describeQuestion(drapeaux, { itemId: 'jp', kindId: 'name2flag' }, { ...OPTS, style: 'type' }, seededRng(2));
    if (v.input.kind !== 'choices') throw new Error('QCM attendu');
    expect(v.input.display).toBe('flag');
    expect(v.input.choices).toHaveLength(4);
    expect(v.input.choices).toContain('jp');
    for (const c of v.input.choices) expect(continentOf(c)).toBe('Asie');
  });

  it('garde le nom du pays choisi, pas son code, dans la liste des erreurs', () => {
    const e = { itemId: 'jp', kindId: 'name2flag' };
    expect(rightAnswer(drapeaux, e)).toBe('jp');
    expect(evaluateChoice(drapeaux, e, 'cn')).toEqual({ ok: false, given: 'Chine', note: null });
    expect(evaluateChoice(drapeaux, e, 'jp').ok).toBe(true);
  });

  it('accepte les autres noms et tolère une faute en saisie', () => {
    expect(evaluateTyped(drapeaux, { itemId: 'us', kindId: 'flag2name' }, 'usa')?.ok).toBe(true);
    expect(evaluateTyped(drapeaux, { itemId: 'cd', kindId: 'flag2name' }, 'RDC')?.ok).toBe(true);
    expect(evaluateTyped(drapeaux, { itemId: 'de', kindId: 'flag2name' }, 'Allemagn')?.note).toEqual({
      kind: 'spelling', right: 'Allemagne',
    });
  });

  it('construit une partie limitée au continent choisi', () => {
    const mode = drapeaux.modes[2];
    if (!mode) throw new Error('mélange');
    const q = buildQueue(drapeaux, mode, { ...OPTS, count: 'all', continent: 'Océanie' }, seededRng(3));
    expect(q).toHaveLength(14);
    expect(new Set(q.map((e) => e.kindId))).toEqual(new Set(['flag2name', 'name2flag']));
  });

  it('décrit un pays dans sa fiche', () => {
    expect(ficheOf(drapeaux, 'fr')).toEqual({ kind: 'country', code: 'fr', nom: 'France', continent: 'Europe' });
  });
});
