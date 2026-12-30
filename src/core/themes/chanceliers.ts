// Thème « Chanceliers allemands » (typologie chronology-timeline) : la RFA depuis 1949.
import data from '../../data/themes/chanceliers.json';
import { FR, perPack } from '../i18n/pack';
import { leadersOf, makeLeaderTheme, toLeaders } from './leaders';

export const CHANCELIERS = toLeaders(data);

export const makeChanceliers = perPack((pack) =>
  makeLeaderTheme(
    {
      id: 'chanceliers',
      locale: pack.locale,
      texts: pack.texts.chanceliers,
      category: 'histoire',
      prefix: 'ch',
      /** Une législature dure 4 ans. */
      maxYears: 4,
      updated: 2026,
      range: { start: 1948, end: 2030 },
      ticks: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020],
    },
    leadersOf(pack, 'chanceliers', CHANCELIERS),
  ),
);

export const chanceliers = makeChanceliers(FR);
