// Textes français du thème « États-Unis ».
import { USA_MAP } from '../../geo';
import type { Pair } from '../texts';

const pair = (a: string, b: string): Pair => [a, b];

export const etats = {
  title: 'Géographie des États-Unis',
  tab: 'États-Unis',
  intro: (n: number) => `Les ${n} États des États-Unis : où ils se trouvent, leur capitale et leur abréviation postale.`,
  mapLabel: 'Carte des 50 États des États-Unis, avec l\'Alaska et Hawaï en médaillon',
  credit: 'Fond de carte : Natural Earth',
  whole: USA_MAP.whole,
  shortcut: { label: 'Nord-Est', aria: 'Zoomer sur les petits États du Nord-Est' },
  statePlaceholder: 'Nom de l\'État',
  cityPlaceholder: 'Nom de la ville',
  questions: {
    etmap: 'Trouvez sur la carte',
    etnom: 'Quel est l\'État en couleur sur la carte ?',
    etcap: 'Quelle est la capitale de cet État ?',
    etville: 'Cette ville est la capitale de quel État ?',
    etcode: 'Quel État porte cette abréviation ?',
  },
  help: {
    etmap: 'Cliquez sur l\'État. L\'Alaska et Hawaï sont en bas à gauche. Molette ou boutons + / − pour zoomer, glisser pour déplacer.',
    etnom: 'Zoomez avec + / − si l\'État est difficile à voir.',
  },
  modes: {
    etcarte: { title: 'Carte : trouver l\'État', desc: 'On vous donne un nom, vous cliquez sur le bon État.' },
    etnom: { title: 'Carte : nommer l\'État', desc: 'Un État s\'allume sur la carte : quel est son nom ?' },
    etcapitale: { title: 'État → capitale', example: pair('Texas', 'Austin') },
    etville: { title: 'Capitale → État', example: pair('Austin', 'Texas') },
    etcode: { title: 'Abréviation → État', example: pair('TX', 'Texas') },
    etmelange: { title: 'Mélange', desc: 'Un peu de tout, au hasard, carte comprise.' },
  },
  labels: { capital: 'Capitale', code: 'Abréviation' },
  review: {
    title: 'Réviser les États',
    placeholder: 'Chercher un État, une capitale, une abréviation…',
    cardDesc: (n: number) => `La liste des ${n} États avec la carte, pour apprendre avant de jouer.`,
    columns: { code: 'Code', state: 'État', capital: 'Capitale' },
    hint: 'Cliquez sur une ligne ou sur la carte.',
  },
};
