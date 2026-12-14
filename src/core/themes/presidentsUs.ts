// Thème « Présidents des États-Unis » (typologie chronology-timeline).
import data from '../../data/themes/presidents-us.json';
import { makeLeaderTheme, toLeaders } from './leaders';

export const PRESIDENTS_US = toLeaders(data);

export const presidentsUs = makeLeaderTheme(
  {
    id: 'presidentsus',
    title: 'Présidents des États-Unis',
    tab: 'Présidents US',
    category: 'histoire',
    intro: `Les ${PRESIDENTS_US.length} présidences des États-Unis, de George Washington à Donald Trump : leur ordre et leurs dates. Grover Cleveland et Donald Trump, élus pour deux mandats non consécutifs, apparaissent deux fois.`,
    words: {
      one: 'président',
      many: 'présidents',
      full: 'président des États-Unis',
      his: 'sa présidence',
      block: 'une présidence',
    },
    prefix: 'us',
    /** Mandat en cours : le dernier possible (22e amendement), soit 4 ans. */
    maxYears: 4,
    updated: 2026,
    range: { start: 1785, end: 2030 },
    ticks: [1800, 1820, 1840, 1860, 1880, 1900, 1920, 1940, 1960, 1980, 2000, 2020],
    examples: { annee: ['1962', 'Kennedy'], debut: ['Lincoln', '1861'], succ: ['Obama', 'Trump'] },
  },
  PRESIDENTS_US,
);
