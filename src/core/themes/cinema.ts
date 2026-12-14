// Thème « Cinéma » (typologie attribute-quiz) : films, réalisateurs et années de sortie.
import data from '../../data/themes/films.json';
import { makeWorkTheme, toWorks } from './works';

export const FILMS = toWorks(data);

export const cinema = makeWorkTheme(
  {
    id: 'cinema',
    title: 'Cinéma',
    tab: 'Cinéma',
    category: 'culture',
    intro: `${FILMS.length} films qui ont marqué l'histoire du cinéma, français et étrangers : leur réalisateur et leur année de sortie.`,
    prefix: 'film',
    words: {
      work: 'film',
      works: 'films',
      author: 'Réalisateur',
      authorQuestion: 'Qui a réalisé ce film ?',
      yearQuestion: 'En quelle année ce film est-il sorti ?',
      workQuestion: 'Citez un film de ce réalisateur',
      workPlaceholder: 'Titre du film',
      authorPlaceholder: 'Nom du réalisateur',
    },
    examples: { annee: ['Titanic', '1997'], oeuvre: ['Hitchcock', 'Psychose'] },
  },
  FILMS,
);
