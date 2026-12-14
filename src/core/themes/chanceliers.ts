// Thème « Chanceliers allemands » (typologie chronology-timeline) : la RFA depuis 1949.
import data from '../../data/themes/chanceliers.json';
import { makeLeaderTheme, toLeaders } from './leaders';

export const CHANCELIERS = toLeaders(data);

export const chanceliers = makeLeaderTheme(
  {
    id: 'chanceliers',
    title: 'Chanceliers allemands',
    tab: 'Chanceliers',
    category: 'histoire',
    intro: `Les ${CHANCELIERS.length} chanceliers de la République fédérale d'Allemagne, de Konrad Adenauer à Friedrich Merz : leur ordre et leurs dates. L'intérim de Walter Scheel (1974) n'est pas compté.`,
    words: {
      one: 'chancelier',
      many: 'chanceliers',
      full: 'chancelier fédéral',
      his: 'sa chancellerie',
      block: 'une chancellerie',
    },
    prefix: 'ch',
    /** Une législature dure 4 ans. */
    maxYears: 4,
    updated: 2026,
    range: { start: 1948, end: 2030 },
    ticks: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020],
    examples: { annee: ['1990', 'Kohl'], debut: ['Merkel', '2005'], succ: ['Brandt', 'Schmidt'] },
  },
  CHANCELIERS,
);
