// Textes français du thème « Os du corps ».
import { BODY_MAP } from '../../geo';
import type { Pair } from '../texts';

const pair = (a: string, b: string): Pair => [a, b];

export const os = {
  title: 'Os du corps humain',
  tab: 'Os du corps',
  intro: (n: number) => `${n} os et groupes d'os du squelette : où ils se trouvent et comment ils s'appellent.`,
  mapLabel: 'Squelette humain vu de face',
  credit: 'Dessin : LadyofHats (domaine public)',
  whole: BODY_MAP.whole,
  bonePlaceholder: 'Nom de l\'os',
  questions: {
    osmap: 'Trouvez cet os sur le squelette',
    osnom: 'Quel est l\'os en couleur sur le squelette ?',
    osdesc: 'De quel os s\'agit-il ?',
  },
  help: {
    osmap: 'Cliquez sur l\'os, à gauche ou à droite. Molette ou boutons + / − pour zoomer, glisser pour déplacer.',
    osnom: 'Zoomez avec + / − si l\'os est difficile à voir.',
  },
  modes: {
    oscarte: { title: 'Squelette : trouver l\'os', desc: 'On vous donne un nom, vous cliquez sur le bon os.' },
    osnom: { title: 'Squelette : nommer l\'os', desc: 'Un os s\'allume sur le squelette : comment s\'appelle-t-il ?' },
    osdesc: { title: 'Description → os', example: pair('Os de la cuisse', 'Fémur') },
    osmelange: { title: 'Mélange', desc: 'Les trois jeux du squelette, au hasard.' },
  },
  inShort: 'En bref',
  review: {
    title: 'Réviser les os',
    placeholder: 'Chercher un os…',
    cardDesc: (n: number) => `Les ${n} os avec le squelette, pour apprendre avant de jouer.`,
    column: 'Os',
    hint: 'Cliquez sur une ligne ou sur le squelette.',
  },
};
