// Thème « Cinéma » (typologie attribute-quiz) : films, réalisateurs, années, acteurs et pays.
import data from '../../data/themes/films.json';
import { makeWorkTheme, toWorks } from './works';

export const FILMS = toWorks(data);

export const cinema = makeWorkTheme(
  {
    id: 'cinema',
    title: 'Cinéma',
    tab: 'Cinéma',
    category: 'culture',
    intro: `${FILMS.length} films qui ont marqué l'histoire du cinéma, dont tous les Oscars du meilleur film, toutes les Palmes d'or et tous les César du meilleur film. Réglage : films français, étrangers ou primés.`,
    prefix: 'film',
    filters: true,
    words: {
      work: 'film',
      works: 'films',
      author: 'Réalisateur',
      authorQuestion: 'Qui a réalisé ce film ?',
      yearQuestion: 'En quelle année ce film est-il sorti ?',
      decadeQuestion: 'De quelle décennie date ce film ?',
      workQuestion: 'Quel film a réalisé…',
      workPlaceholder: 'Titre du film',
      authorPlaceholder: 'Nom du réalisateur',
      paysQuestion: 'De quel pays vient ce film ?',
      paysSubject: 'work',
      actorQuestion: 'Qui joue dans ce film ?',
    },
    examples: { annee: ['Titanic', '1997'], oeuvre: ['Hitchcock', 'Psychose'] },
  },
  FILMS,
);
