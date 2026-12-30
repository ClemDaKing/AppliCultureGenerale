// Thème « Cinéma » (typologie attribute-quiz) : films, réalisateurs, années et acteurs.
import data from '../../data/themes/films.json';
import { acceptedNames, translated } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import type { WorkItem } from '../types';
import { makeWorkTheme, sortByTitle, toWorks } from './works';

export const FILMS = toWorks(data);

/** « Joel et Ethan Coen » → « Joel », « Ethan Coen ». */
const teamOf = (s: string) => s.split(/, | et /);

function filmsOf({ locale, names }: LocalePack): readonly WorkItem[] {
  if (!names) return FILMS;
  const person = (s: string) => names.people.names[s] ?? s;
  const team = (s: string) => teamOf(s).map(person).join(', ').replace(/, (?=[^,]*$)/, ` ${names.people.and} `);
  const surname = (s: string) => s.split(' ').at(-1) ?? s;
  const films = FILMS.map((f): WorkItem => {
    const t = translated(names.films, f.id, 'film');
    const auteur = team(f.auteur);
    const renamed = teamOf(f.auteur).filter((p) => person(p) !== p).map((p) => surname(person(p)));
    return {
      ...f,
      titre: t.titre,
      alt: acceptedNames(locale, t.titre, t.alt, [f.titre, ...f.alt]),
      auteur,
      auteurAlt: acceptedNames(locale, auteur, [...renamed, ...(names.people.teams[f.auteur] ?? []), ...f.auteurAlt.map(team)], [f.auteur, ...f.auteurAlt]),
      ...(f.acteurs ? { acteurs: f.acteurs.map(person), acteursAlt: f.acteurs.filter((a) => person(a) !== a) } : {}),
    };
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
