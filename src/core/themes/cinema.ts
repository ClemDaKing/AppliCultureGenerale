// Thème « Cinéma » (typologie attribute-quiz) : films, réalisateurs, années et acteurs.
import data from '../../data/themes/films.json';
import { acceptedNames, translated } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import type { WorkItem } from '../types';
import { makeWorkTheme, sortByTitle, toWorks } from './works';

export const FILMS = toWorks(data);

function filmsOf({ locale, names }: LocalePack): readonly WorkItem[] {
  if (!names) return FILMS;
  const films = FILMS.map((f): WorkItem => {
    const t = translated(names.films, f.id, 'film');
    return { ...f, titre: t.titre, alt: acceptedNames(locale, t.titre, t.alt, [f.titre, ...f.alt]) };
  });
  return sortByTitle(films, locale);
}

export const makeCinema = perPack((pack) =>
  makeWorkTheme(
    { id: 'cinema', locale: pack.locale, texts: pack.texts.cinema, category: 'culture', prefix: 'film', filters: true },
    filmsOf(pack),
  ),
);

export const cinema = makeCinema(FR);
