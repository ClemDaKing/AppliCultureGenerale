import { describe, expect, it } from 'vitest';
import { canon, canonFor, capitalize, judge, lev } from './normalize';

describe('canon', () => {
  it('supprime accents, casse, ponctuation et espaces', () => {
    expect(canon('Côte-d\'Or')).toBe('cotedor');
    expect(canon('  ÉVRY-Courcouronnes ')).toBe('evrycourcouronnes');
    expect(canon('Saint-Étienne')).toBe('saintetienne');
  });

  it('supprime l’article initial', () => {
    expect(canon('la Loire')).toBe('loire');
    expect(canon('Le Puy-en-Velay')).toBe('puyenvelay');
    expect(canon('les Landes')).toBe('landes');
    expect(canon('l\'Ain')).toBe('ain');
    expect(canon('l’Isère')).toBe('isere');
    expect(canon('l\'océan Atlantique')).toBe('oceanatlantique');
  });

  it('ne supprime pas un « la » qui commence un mot', () => {
    expect(canon('Landes')).toBe('landes');
    expect(canon('Laon')).toBe('laon');
  });

  it('supprime les zéros de tête mais garde un zéro seul', () => {
    expect(canon('09')).toBe('9');
    expect(canon('9')).toBe('9');
    expect(canon('0')).toBe('0');
    expect(canon('2A')).toBe('2a');
    expect(canon('976')).toBe('976');
  });
});

describe('lev', () => {
  it('calcule la distance d’édition', () => {
    expect(lev('', '')).toBe(0);
    expect(lev('abc', '')).toBe(3);
    expect(lev('chat', 'chats')).toBe(1);
    expect(lev('kitten', 'sitting')).toBe(3);
  });
});

describe('judge', () => {
  it('renvoie null pour une saisie vide', () => {
    expect(judge('', ['Ain'])).toBeNull();
    expect(judge('  - ', ['Ain'])).toBeNull();
  });

  it('accepte accents, casse et article', () => {
    expect(judge('ariege', ['Ariège'])).toBe('ok');
    expect(judge('LA LOIRE', ['la Loire'])).toBe('ok');
    expect(judge('loire', ['la Loire'])).toBe('ok');
  });

  it('accepte les numéros avec ou sans zéro, et la Corse', () => {
    expect(judge('9', ['09'], true)).toBe('ok');
    expect(judge('09', ['09'], true)).toBe('ok');
    expect(judge('2a', ['2A'], true)).toBe('ok');
    expect(judge('2B', ['2A'], true)).toBe('bad');
  });

  it('accepte les autres graphies (Le Puy, Évry, Cergy)', () => {
    expect(judge('le puy', ['Le Puy-en-Velay', 'Le Puy'])).toBe('ok');
    expect(judge('Evry', ['Évry-Courcouronnes', 'Évry'])).toBe('ok');
    expect(judge('cergy', ['Pontoise', 'Cergy', 'Cergy-Pontoise'])).toBe('ok');
  });

  it('accepte « atlantique » pour l’océan Atlantique', () => {
    expect(judge('atlantique', ["l'océan Atlantique", 'atlantique', 'ocean'])).toBe('ok');
  });

  it('tolère une faute sur une réponse d’au moins 5 caractères', () => {
    expect(judge('Bordaux', ['Bordeaux'])).toBe('almost');
    expect(judge('Garone', ['la Garonne'])).toBe('almost');
  });

  it('ne tolère pas de faute sous 5 caractères ni au-delà d’une faute', () => {
    expect(judge('Foi', ['Foix'])).toBe('bad');
    expect(judge('Bordx', ['Bordeaux'])).toBe('bad');
  });

  it('désactive la tolérance en mode exact', () => {
    expect(judge('Bordaux', ['Bordeaux'], true)).toBe('bad');
  });
});

describe('canonFor et judge par langue', () => {
  it('retire l’article de la langue, et lui seul', () => {
    expect(canonFor('fr')('Le Havre')).toBe(canon('Le Havre'));
    expect(canonFor('en')('The Gambia')).toBe('gambia');
    expect(canonFor('es')('El Salvador')).toBe('salvador');
    expect(canonFor('de')('Die Schweiz')).toBe('schweiz');
    expect(canonFor('it')("L'Aquila")).toBe('aquila');
    expect(canonFor('it')('Gli Stati Uniti')).toBe('statiuniti');
    // Un mot qui commence comme un article n'est pas amputé.
    expect(canonFor('en')('Theodore')).toBe('theodore');
    expect(canonFor('de')('Dieburg')).toBe('dieburg');
    expect(canonFor('it')('Iran')).toBe('iran');
  });

  it('écrit ß, æ, œ, ø et ł en lettres simples, sauf en français où rien ne change', () => {
    expect(canonFor('de')('Gießen')).toBe('giessen');
    expect(canonFor('en')('Łódź Tromsø')).toBe('lodztromso');
    expect(canon('Gießen')).toBe('gieen');
  });

  it('en allemand, lit ae, oe et ue comme ä, ö et ü', () => {
    for (const [a, b] of [['Koeln', 'Köln'], ['Muenchen', 'München'], ['Aegypten', 'Ägypten'], ['Oesterreich', 'Österreich']] as const) {
      expect(judge(a, [b], true, 'de')).toBe('ok');
    }
    expect(canonFor('es')('Koeln')).toBe('koeln');
    expect(canon('Koeln')).toBe('koeln');
  });

  it('lit « & » comme le mot de liaison, sauf en français où rien ne change', () => {
    expect(canonFor('en')('Trinidad & Tobago')).toBe(canonFor('en')('Trinidad and Tobago'));
    expect(canonFor('de')('Bonnie & Clyde')).toBe('bonnieundclyde');
    expect(canon('Bonnie & Clyde')).toBe('bonnieclyde');
  });

  it('juge une saisie dans la langue demandée', () => {
    expect(judge('the netherlands', ['Netherlands'], false, 'en')).toBe('ok');
    expect(judge('the netherlands', ['Netherlands'])).toBe('bad');
  });
});

describe('capitalize', () => {
  it('met la première lettre en majuscule', () => {
    expect(capitalize('la Loire')).toBe('La Loire');
    expect(capitalize("l'Ain")).toBe("L'Ain");
    expect(capitalize('')).toBe('');
  });
});
