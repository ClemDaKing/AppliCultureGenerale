// Textes anglais du tableau périodique et des os du corps.
import type { ThemeTexts } from '../texts';

export const tableau: ThemeTexts['tableau'] = {
  title: 'Periodic table',
  intro: (n) => `The ${n} chemical elements: their symbol, their atomic number and their place in the table. Start with the first 20.`,
  familles: {
    'alcalin': 'alkali metal',
    'alcalino-terreux': 'alkaline earth metal',
    'transition': 'transition metal',
    'lanthanide': 'lanthanide',
    'actinide': 'actinide',
    'metal-pauvre': 'post-transition metal',
    'metalloide': 'metalloid',
    'non-metal': 'nonmetal',
    'halogene': 'halogen',
    'gaz-noble': 'noble gas',
  },
  namePlaceholder: 'Name of the element',
  symbolPlaceholder: 'e.g. Fe',
  questions: {
    cell: 'Find its cell in the table',
    mute: 'Blank table: which element is highlighted?',
    sym2nom: 'Which element has this symbol?',
    nom2sym: 'What is the symbol of this element?',
    z2nom: 'Which element has this atomic number?',
  },
  help: {
    cell: 'Click on the cell. Scroll the table on a small screen.',
    mute: 'The highlighted cell gives its position: period (row) and group (column).',
  },
  iron: 'Iron',
  modes: {
    tcase: { title: 'Find the cell', desc: 'You are given an element, you click on its cell.' },
    tmuet: { title: 'Blank table', desc: 'A cell lights up in the empty table: which element is it?' },
    tsym2nom: 'Symbol → name',
    tnom2sym: 'Name → symbol',
    tz2nom: 'Atomic number → element',
    tmelange: { title: 'Mix', desc: 'A bit of everything at random, table included.' },
  },
  review: {
    title: 'Study the periodic table',
    placeholder: 'Search for a name, a symbol, a family…',
    cardDesc: (n) => `The ${n} elements with the table, to learn before you play.`,
    symbol: 'Symbol',
    element: 'Element',
    family: 'Family',
    hint: 'Click on a row or on a cell of the table.',
  },
};

export const os: ThemeTexts['os'] = {
  title: 'Bones of the human body',
  tab: 'Bones',
  intro: (n) => `${n} bones and groups of bones of the skeleton: where they are and what they are called.`,
  mapLabel: 'Human skeleton, front view',
  credit: 'Drawing: LadyofHats (public domain)',
  whole: { label: 'Skeleton', aria: 'Show the whole skeleton' },
  bonePlaceholder: 'Name of the bone',
  questions: {
    osmap: 'Find this bone on the skeleton',
    osnom: 'Which bone is highlighted on the skeleton?',
    osdesc: 'Which bone is this?',
  },
  help: {
    osmap: 'Click on the bone, on the left or the right. Use the wheel or the + / − buttons to zoom, drag to move.',
    osnom: 'Zoom with + / − if the bone is hard to see.',
  },
  modes: {
    oscarte: { title: 'Skeleton: find the bone', desc: 'You are given a name, you click on the right bone.' },
    osnom: { title: 'Skeleton: name the bone', desc: 'A bone lights up on the skeleton: what is it called?' },
    osdesc: { title: 'Description → bone', example: ['Thigh bone', 'Femur'] },
    osmelange: { title: 'Mix', desc: 'The three skeleton games, at random.' },
  },
  inShort: 'In short',
  review: {
    title: 'Study the bones',
    placeholder: 'Search for a bone…',
    cardDesc: (n) => `The ${n} bones with the skeleton, to learn before you play.`,
    column: 'Bone',
    hint: 'Click on a row or on the skeleton.',
  },
};
