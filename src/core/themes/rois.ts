// Thème « Rois de France » (typologie chronology-timeline) : des Capétiens à la monarchie de Juillet, en français seulement.
import data from '../../data/themes/rois.json';
import { leaderTexts } from '../i18n/fr/leaders';
import { makeLeaderTheme, toLeaders } from './leaders';

export const ROIS = toLeaders(data);

export const rois = makeLeaderTheme(
  {
    id: 'rois',
    locale: 'fr',
    category: 'histoire',
    texts: leaderTexts({
      title: 'Rois de France',
      tab: 'Rois de France',
      intro: (n) => `Les ${n} rois de France, d'Hugues Capet (987) à Louis-Philippe (1848) : leur ordre, leurs dates et leur dynastie. Ne sont pas comptés les empereurs, ni Jean Ier le Posthume (5 jours en 1316) ; les Cent-Jours (1815) sont inclus dans le règne de Louis XVIII.`,
      one: 'roi',
      many: 'rois',
      full: 'roi de France',
      his: 'son règne',
      block: 'un règne',
      examples: { annee: ['1610', 'Louis XIII'], debut: ['François Ier', '1515'], succ: ['Henri III', 'Henri IV'] },
    }),
    prefix: 'roi',
    // Aucun règne en cours : ces deux bornes ne servent pas.
    maxYears: 1,
    updated: 2026,
    range: { start: 975, end: 1860 },
    ticks: [1000, 1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400, 1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850],
    exactNames: true,
  },
  ROIS,
);
