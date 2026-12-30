// Textes français des deux thèmes sur les pays : drapeaux et culture générale.
import type { Continent } from '../../items';
import type { Pair } from '../texts';

const continents: Readonly<Record<Continent, string>> = {
  'Afrique': 'Afrique',
  'Amérique du Nord': 'Amérique du Nord',
  'Amérique du Sud': 'Amérique du Sud',
  'Asie': 'Asie',
  'Europe': 'Europe',
  'Océanie': 'Océanie',
};
const pair = (a: string, b: string): Pair => [a, b];

export const countries = {
  continents,
  labels: { flag: 'Drapeau', country: 'Pays', capital: 'Capitale', currency: 'Monnaie', continent: 'Continent' },
  placeholders: { country: 'Nom du pays', capital: 'Nom de la capitale', currency: 'Nom de la monnaie', continent: 'Nom du continent' },
  drapeaux: {
    title: 'Drapeaux du monde',
    tab: 'Drapeaux',
    intro: (n: number) => `${n} drapeaux, ceux des pays membres de l'ONU, du Vatican et de la Palestine. Commencez par un continent, puis élargissez au monde entier.`,
    questions: { flag2name: 'À quel pays appartient ce drapeau ?', name2flag: 'Quel est le drapeau de ce pays ?' },
    modes: {
      drapeau: { title: 'Drapeau → pays', desc: 'On vous montre un drapeau, vous trouvez le pays.' },
      /** L'exemple montre ce pays et son drapeau (code `fr`). */
      pays2drapeau: { title: 'Pays → drapeau', example: 'France' },
      drapmelange: { title: 'Mélange', desc: 'Les deux jeux des drapeaux, au hasard.' },
    },
    review: {
      title: 'Réviser les drapeaux',
      placeholder: 'Chercher un pays, un continent…',
      cardDesc: (n: number) => `Les ${n} drapeaux et leur pays, pour apprendre avant de jouer.`,
      hint: 'Cliquez sur une ligne ou sur un drapeau.',
    },
  },
  culture: {
    title: 'Culture générale',
    intro: (n: number) => `Les ${n} pays du monde : leur capitale, leur monnaie et leur continent. Commencez par un continent, puis élargissez au monde entier.`,
    questions: {
      capitale: 'Quelle est la capitale de ce pays ?',
      pays: 'De quel pays est-ce la capitale ?',
      monnaie: 'Quelle est la monnaie de ce pays ?',
      continent: 'Sur quel continent se trouve ce pays ?',
    },
    modes: {
      cgcapitale: { title: 'Pays → capitale', desc: 'On vous donne un pays, vous trouvez sa capitale.' },
      cgpays: { title: 'Capitale → pays', example: pair('Ottawa', 'Canada') },
      cgmonnaie: { title: 'Pays → monnaie', example: pair('Japon', 'yen') },
      cgcontinent: { title: 'Pays → continent', example: pair('Pérou', 'Amérique du Sud') },
      cgmelange: { title: 'Mélange', desc: 'Capitales, monnaies et continents, au hasard.' },
    },
    review: {
      title: 'Réviser les pays du monde',
      placeholder: 'Chercher un pays…',
      cardDesc: (n: number) => `Les ${n} pays, en fiches à retourner, pour apprendre avant de jouer.`,
      hint: 'Cliquez sur une ligne du tableau, puis révélez les réponses sur la fiche.',
    },
  },
};
