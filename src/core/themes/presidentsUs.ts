// Thème « Présidents des États-Unis » (typologie chronology-timeline).
import data from '../../data/themes/presidents-us.json';
import { FR, perPack } from '../i18n/pack';
import { leadersOf, makeLeaderTheme, toLeaders } from './leaders';

export const PRESIDENTS_US = toLeaders(data);

export const makePresidentsUs = perPack((pack) =>
  makeLeaderTheme(
    {
      id: 'presidentsus',
      locale: pack.locale,
      texts: pack.texts.presidentsUs,
      category: 'histoire',
      prefix: 'us',
      /** Mandat en cours : le dernier possible (22e amendement), soit 4 ans. */
      maxYears: 4,
      updated: 2026,
      range: { start: 1785, end: 2030 },
      ticks: [1800, 1820, 1840, 1860, 1880, 1900, 1920, 1940, 1960, 1980, 2000, 2020],
    },
    leadersOf(pack, 'presidentsus', PRESIDENTS_US),
  ),
);

export const presidentsUs = makePresidentsUs(FR);
