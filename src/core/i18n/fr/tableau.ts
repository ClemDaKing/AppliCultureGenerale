// Textes français du tableau périodique.
import type { Famille } from '../../items';

const familles: Readonly<Record<Famille, string>> = {
  'alcalin': 'métal alcalin',
  'alcalino-terreux': 'métal alcalino-terreux',
  'transition': 'métal de transition',
  'lanthanide': 'lanthanide',
  'actinide': 'actinide',
  'metal-pauvre': 'métal pauvre',
  'metalloide': 'métalloïde',
  'non-metal': 'non-métal',
  'halogene': 'halogène',
  'gaz-noble': 'gaz noble',
};

export const tableau = {
  title: 'Tableau périodique',
  intro: (n: number) => `Les ${n} éléments chimiques : leur symbole, leur numéro atomique et leur place dans le tableau. Commencez par les 20 premiers.`,
  familles,
  namePlaceholder: 'Nom de l\'élément',
  symbolPlaceholder: 'Ex. : Fe',
  questions: {
    cell: 'Trouvez sa case dans le tableau',
    mute: 'Tableau muet : quel est l\'élément en couleur ?',
    sym2nom: 'Quel élément a ce symbole ?',
    nom2sym: 'Quel est le symbole de cet élément ?',
    z2nom: 'Quel élément a ce numéro atomique ?',
  },
  help: {
    cell: 'Cliquez sur la case. Faites défiler le tableau sur un petit écran.',
    mute: 'La case allumée donne sa place : période (ligne) et groupe (colonne).',
  },
  /** Nom du fer, pris en exemple. */
  iron: 'Fer',
  modes: {
    tcase: { title: 'Trouver la case', desc: 'On vous donne un élément, vous cliquez sur sa case.' },
    tmuet: { title: 'Tableau muet', desc: 'Une case s\'allume dans le tableau vide : quel est cet élément ?' },
    tsym2nom: 'Symbole → nom',
    tnom2sym: 'Nom → symbole',
    tz2nom: 'Numéro atomique → élément',
    tmelange: { title: 'Mélange', desc: 'Un peu de tout, au hasard, tableau compris.' },
  },
  review: {
    title: 'Réviser le tableau périodique',
    placeholder: 'Chercher un nom, un symbole, une famille…',
    cardDesc: (n: number) => `Les ${n} éléments avec le tableau, pour apprendre avant de jouer.`,
    symbol: 'Symbole',
    element: 'Élément',
    family: 'Famille',
    hint: 'Cliquez sur une ligne ou sur une case du tableau.',
  },
};
