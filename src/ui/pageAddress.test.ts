import { describe, expect, it } from 'vitest';
import { screenAt, staleAddress } from './pageAddress';

const SITE = 'https://exemple.org/quiz/';

describe('adresses directes', () => {
  it('ouvrent la confidentialité et la suppression du compte, dans toutes les langues', () => {
    expect(screenAt('?page=confidentialite').view).toBe('privacy');
    expect(screenAt('?page=supprimer-compte').view).toBe('deletion');
    expect(screenAt('?lang=en&page=supprimer-compte').view).toBe('deletion');
  });

  it('mènent à l’accueil sans page, ou avec une page inconnue', () => {
    for (const search of ['', '?lang=en', '?page=', '?page=quiz', '?page=constructor']) expect(screenAt(search).view).toBe('home');
  });

  it('restent dans la barre d’adresse tant que la page est affichée', () => {
    expect(staleAddress(`${SITE}?page=confidentialite`, 'privacy')).toBeNull();
    expect(staleAddress(SITE, 'home')).toBeNull();
  });

  it('en sortent avec la page, sans toucher à la langue', () => {
    expect(staleAddress(`${SITE}?page=confidentialite`, 'home')).toBe(SITE);
    expect(staleAddress(`${SITE}?lang=en&page=supprimer-compte`, 'account')).toBe(`${SITE}?lang=en`);
    expect(staleAddress(`${SITE}?page=quiz`, 'home')).toBe(SITE);
  });
});
