// Thème « Tableau périodique » (typologie structured-matrix).
import data from '../../data/themes/elements.json';
import { canon } from '../normalize';
import { PERIODIC_MARKERS, PERIODIC_SIZE, periodicCell } from '../periodic';
import type { ElementItem, Famille, GameOptions, QuestionKind, StructuredMatrixTheme, Subject } from '../types';

/** Libellés français des familles, dans l'ordre de la légende. */
export const FAMILLES: Readonly<Record<Famille, string>> = {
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

function toFamille(s: string): Famille {
  const f = (Object.keys(FAMILLES) as Famille[]).find((k) => k === s);
  if (!f) throw new Error(`Famille inconnue : ${s}`);
  return f;
}

export const ELEMENTS: readonly ElementItem[] = data.map((e) => ({
  kind: 'element',
  id: String(e.z),
  z: e.z,
  symbole: e.symbole,
  nom: e.nom,
  famille: toFamille(e.famille),
  alt: e.alt,
}));

/** Éléments retenus : les 20 ou 36 premiers, ou tous. */
export function elementPool(opts: GameOptions): readonly ElementItem[] {
  const limit = opts.elements;
  return limit === 'all' ? ELEMENTS : ELEMENTS.filter((e) => e.z <= limit);
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
const names = (opts: GameOptions) => elementPool(opts).map((e) => e.nom);
const CLICK_HELP = 'Cliquez sur la case. Faites défiler le tableau sur un petit écran.';

const kinds: Readonly<Record<string, QuestionKind<ElementItem>>> = {
  cell: {
    label: 'Trouvez sa case dans le tableau',
    map: 'show',
    help: CLICK_HELP,
    answer: { kind: 'click' },
    subject: (e) => text(e.nom),
  },
  mute: {
    label: 'Tableau muet : quel est l\'élément en couleur ?',
    map: 'lit',
    help: 'La case allumée donne sa place : période (ligne) et groupe (colonne).',
    subject: () => ({ kind: 'none' }),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'élément', right: (e) => e.nom, alt: (e) => e.alt, pool: (_e, o) => names(o) },
  },
  sym2nom: {
    label: 'Quel élément a ce symbole ?',
    map: 'none',
    help: '',
    subject: (e) => text(e.symbole),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'élément', right: (e) => e.nom, alt: (e) => e.alt, pool: (_e, o) => names(o) },
  },
  nom2sym: {
    label: 'Quel est le symbole de cet élément ?',
    map: 'none',
    help: '',
    subject: (e) => text(e.nom),
    answer: {
      kind: 'text', exact: true, placeholder: 'Ex. : Fe', right: (e) => e.symbole, alt: () => [],
      pool: (_e, o) => elementPool(o).map((x) => x.symbole),
    },
  },
  z2nom: {
    label: 'Quel élément a ce numéro atomique ?',
    map: 'none',
    help: '',
    subject: (e) => text(String(e.z)),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'élément', right: (e) => e.nom, alt: (e) => e.alt, pool: (_e, o) => names(o) },
  },
};

export const tableau: StructuredMatrixTheme<ElementItem> = {
  typology: 'structured-matrix',
  id: 'tableau',
  title: 'Tableau périodique',
  tab: 'Tableau périodique',
  category: 'sciences',
  intro: `Les ${ELEMENTS.length} éléments chimiques : leur symbole, leur numéro atomique et leur place dans le tableau. Commencez par les 20 premiers.`,
  items: ELEMENTS,
  kinds,
  settings: ['count', 'elements'],
  size: PERIODIC_SIZE,
  markers: PERIODIC_MARKERS,
  modes: [
    { id: 'tcase', title: 'Trouver la case', kinds: ['cell'], desc: 'On vous donne un élément, vous cliquez sur sa case.', big: true },
    { id: 'tmuet', title: 'Tableau muet', kinds: ['mute'], desc: 'Une case s\'allume dans le tableau vide : quel est cet élément ?' },
    { id: 'tsym2nom', title: 'Symbole → nom', kinds: ['sym2nom'], example: [text('Fe'), text('Fer')] },
    { id: 'tnom2sym', title: 'Nom → symbole', kinds: ['nom2sym'], example: [text('Fer'), text('Fe')] },
    { id: 'tz2nom', title: 'Numéro atomique → élément', kinds: ['z2nom'], example: [text('26'), text('Fer')] },
    { id: 'tmelange', title: 'Mélange', kinds: ['cell', 'mute', 'sym2nom', 'nom2sym', 'z2nom'], desc: 'Un peu de tout, au hasard, tableau compris.' },
  ],
  pool: elementPool,
  cellOf: (e) => periodicCell(e.z),
  cellLabel: (e) => e.symbole,
  fiche: (e) => ({ kind: 'element', z: e.z, symbole: e.symbole, nom: e.nom, famille: e.famille, familleLabel: FAMILLES[e.famille] }),
  pickedName: (e) => e.nom,
  hoverLabel: (e) => `${e.z} · ${e.symbole} · ${e.nom}`,
  review: {
    title: 'Réviser le tableau périodique',
    placeholder: 'Chercher un nom, un symbole, une famille…',
    cardDesc: `Les ${ELEMENTS.length} éléments avec le tableau, pour apprendre avant de jouer.`,
    columns: ['Z', 'Symbole', 'Élément', 'Famille'],
    hint: 'Cliquez sur une ligne ou sur une case du tableau.',
    cells: (e) => [
      { text: String(e.z), style: 'num' },
      { text: e.symbole, style: 'strong' },
      { text: e.nom, style: 'plain' },
      { text: FAMILLES[e.famille], style: 'plain' },
    ],
    searchKey: (e) => [String(e.z), e.symbole, e.nom, ...e.alt, FAMILLES[e.famille]].map(canon).join(' '),
  },
};
