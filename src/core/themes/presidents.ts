// Thème « Présidents de la Ve République » (typologie chronology-timeline), en français seulement.
import data from '../../data/themes/presidents.json';
import { leaderTexts } from '../i18n/fr/leaders';
import { makeLeaderTheme, toLeaders } from './leaders';

export const PRESIDENTS = toLeaders(data);

export const presidents = makeLeaderTheme(
  {
    id: 'presidents',
    locale: 'fr',
    category: 'histoire',
    texts: leaderTexts({
      title: 'Présidents de la République',
      tab: 'Présidents',
      intro: (n) => `Les ${n} présidents de la Ve République, de Charles de Gaulle à Emmanuel Macron : leur ordre et leurs dates. Les intérims d'Alain Poher (1969 et 1974) ne sont pas comptés.`,
      one: 'président',
      many: 'présidents',
      full: 'président de la République',
      his: 'sa présidence',
      block: 'une présidence',
      examples: { annee: ['1990', 'Mitterrand'], debut: ['Chirac', '1995'], succ: ['Pompidou', 'Giscard'] },
    }),
    // Préfixe et identifiants de mode inchangés : les records des joueurs sont conservés.
    prefix: 'p',
    /** Deux quinquennats consécutifs au plus. */
    maxYears: 10,
    updated: 2026,
    range: { start: 1958, end: 2028 },
    ticks: [1960, 1970, 1980, 1990, 2000, 2010, 2020],
  },
  PRESIDENTS,
);
