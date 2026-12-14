// Thème « Chanson » (typologie attribute-quiz) : chansons, interprètes et années de sortie.
import data from '../../data/themes/chansons.json';
import { makeWorkTheme, toWorks } from './works';

export const CHANSONS = toWorks(data);

export const chansons = makeWorkTheme(
  {
    id: 'chanson',
    title: 'Chanson',
    tab: 'Chanson',
    category: 'culture',
    intro: `${CHANSONS.length} chansons françaises et internationales, de Piaf à Stromae : leur interprète et leur année de sortie.`,
    prefix: 'chant',
    words: {
      work: 'chanson',
      works: 'chansons',
      author: 'Interprète',
      authorQuestion: 'Qui interprète cette chanson ?',
      yearQuestion: 'En quelle année cette chanson est-elle sortie ?',
      workQuestion: 'Citez une chanson de cet interprète',
      workPlaceholder: 'Titre de la chanson',
      authorPlaceholder: 'Nom de l\'interprète',
    },
    examples: { annee: ['Bohemian Rhapsody', '1975'], oeuvre: ['Piaf', 'La Vie en rose'] },
  },
  CHANSONS,
);
