import { describe, expect, it } from 'vitest';
import { checkPseudo, cleanPseudo, pseudoKey, pseudoLocked, pseudoMessage, PSEUDO_MAX } from './pseudo';

describe('pseudo', () => {
  it('nettoie les espaces', () => {
    expect(cleanPseudo('  Jean   Pierre ')).toBe('Jean Pierre');
  });

  it('accepte lettres accentuées, chiffres, espaces, tirets et soulignés', () => {
    for (const p of ['Clém', 'Zoé_75', 'Jean-Édouard', 'Ana 2', 'Ægir']) expect(checkPseudo(p).ok).toBe(true);
    expect(checkPseudo(' Zoé  75 ')).toEqual({ ok: true, pseudo: 'Zoé 75', key: 'zoe75' });
  });

  it('même clé pour deux graphies du même pseudo', () => {
    expect(pseudoKey('Jean-Édouard')).toBe(pseudoKey('jean edouard'));
  });

  it('refuse trop court, trop long, caractères interdits', () => {
    expect(checkPseudo('ab')).toEqual({ ok: false, problem: 'short' });
    expect(checkPseudo('a-b')).toEqual({ ok: false, problem: 'short' });
    expect(checkPseudo('   ')).toEqual({ ok: false, problem: 'short' });
    expect(checkPseudo('x'.repeat(PSEUDO_MAX + 1))).toEqual({ ok: false, problem: 'long' });
    for (const p of ['moi@site', 'a.b.c', '<b>gras</b>', 'émoji 😀']) expect(checkPseudo(p)).toEqual({ ok: false, problem: 'chars' });
  });

  it('refuse les grossièretés et les noms réservés, sans toucher aux mots innocents', () => {
    for (const p of ['Admin', 'gros con', 'GrosConnard', 'Modérateur', 'fdp_92', 'Hitler88']) {
      expect(checkPseudo(p)).toEqual({ ok: false, problem: 'forbidden' });
    }
    // Le nom de l'appli : personne ne doit pouvoir parler en son nom.
    for (const p of ['Curioquiz', 'curio-quiz', 'Équipe Curioquiz', 'LeCurioquiz1']) expect(checkPseudo(p)).toEqual({ ok: false, problem: 'forbidden' });
    for (const p of ['Conrad', 'Badminton', 'Technique', 'Constance', 'Pierre-Dominique']) expect(checkPseudo(p).ok).toBe(true);
  });

  it('devient définitif au premier résultat classé', () => {
    expect(pseudoLocked([])).toBe(false);
    expect(pseudoLocked(['carte~10'])).toBe(true);
  });

  it('explique chaque refus', () => {
    for (const p of ['short', 'long', 'chars', 'forbidden'] as const) expect(pseudoMessage(p).trim()).not.toBe('');
  });
});
