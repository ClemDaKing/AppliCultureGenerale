// Textes français du thème « Fleuves des États-Unis ».
import { USA_MAP } from '../../geo';
import type { Pair } from '../texts';

const pair = (a: string, b: string): Pair => [a, b];

export const fleuvesUs = {
  title: 'Fleuves des États-Unis',
  tab: 'Fleuves américains',
  intro: (n: number) => `${n} grands cours d'eau des États-Unis : où ils coulent et où ils se jettent. Un fleuve se jette dans la mer, une rivière se jette dans un autre cours d'eau.`,
  mapLabel: 'Carte des grands fleuves et rivières des États-Unis',
  credit: 'Fond de carte et cours d\'eau : Natural Earth',
  whole: USA_MAP.whole,
  questions: {
    fumap: 'Cliquez sur ce cours d\'eau',
    funame: 'Quel est le cours d\'eau en couleur sur la carte ?',
    fudest: 'Où se jette ce cours d\'eau ?',
  },
  help: {
    fumap: 'Cliquez sur la ligne bleue. Molette ou boutons + / − pour zoomer, glisser pour déplacer.',
    funame: 'Zoomez avec + / − si le cours d\'eau est difficile à voir.',
  },
  /** « Le Missouri se jette dans… » (nom déjà en majuscule). */
  flowsInto: (river: string) => `${river} se jette dans…`,
  riverPlaceholder: 'Nom du cours d\'eau',
  destPlaceholder: 'Un cours d\'eau, un golfe ou un océan',
  modes: {
    fucarte: { title: 'Carte : trouver le cours d\'eau', desc: 'On vous donne un nom, vous cliquez sur la bonne ligne bleue.' },
    funom: { title: 'Carte : nommer le cours d\'eau', desc: 'Un cours d\'eau s\'allume sur la carte : quel est son nom ?' },
    fudest: { title: 'Où se jette-t-il ?', example: pair('le Missouri', 'le Mississippi') },
    fumelange: { title: 'Mélange', desc: 'Les trois jeux des cours d\'eau, au hasard.' },
  },
  /** Cours d'eau qui se jette dans la mer, ou dans un autre cours d'eau. */
  types: { sea: 'fleuve', river: 'rivière' },
  review: {
    title: 'Réviser les fleuves américains',
    placeholder: 'Chercher un cours d\'eau…',
    cardDesc: (n: number) => `Les ${n} cours d'eau et où ils se jettent, avec la carte.`,
    columns: { river: 'Cours d\'eau', type: 'Type', dest: 'Se jette dans' },
    hint: 'Cliquez sur une ligne ou sur la carte.',
  },
};
