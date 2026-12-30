// Thème « Chanson » (typologie attribute-quiz) : chansons, interprètes, années et pays, en français seulement.
import data from '../../data/themes/chansons.json';
import { workTexts } from '../i18n/fr/works';
import { makeWorkTheme, toWorks } from './works';

export const CHANSONS = toWorks(data);

export const chansons = makeWorkTheme(
  {
    id: 'chanson',
    locale: 'fr',
    category: 'culture',
    prefix: 'chant',
    texts: workTexts({
      title: 'Chanson',
      intro: (n) => `${n} chansons françaises et internationales, de Piaf à Stromae : interprète, année et pays.`,
      work: 'chanson',
      works: 'chansons',
      author: 'Interprète',
      authorQuestion: 'Qui interprète cette chanson ?',
      yearQuestion: 'En quelle année cette chanson est-elle sortie ?',
      decadeQuestion: 'De quelle décennie date cette chanson ?',
      workQuestion: 'Quelle chanson interprète…',
      workPlaceholder: 'Titre de la chanson',
      authorPlaceholder: 'Nom de l\'interprète',
      paysQuestion: 'De quel pays vient cet interprète ?',
      examples: { annee: ['Bohemian Rhapsody', '1975'], oeuvre: ['Piaf', 'La Vie en rose'] },
    }),
  },
  CHANSONS,
);
