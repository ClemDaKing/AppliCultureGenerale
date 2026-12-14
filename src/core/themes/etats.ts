// Thème « États-Unis » (typologie geo-map) : les 50 États, leur capitale et leur abréviation postale.
import data from '../../data/themes/etats.json';
import { USA_MAP } from '../geo';
import { canon } from '../normalize';
import type { GeoMapTheme, QuestionKind, StateItem, Subject } from '../types';

export const STATES: readonly StateItem[] = data
  .map((s) => ({ kind: 'etat' as const, id: s.code, ...s }))
  .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

/** Petits États de la côte Est, visés par le bouton « Nord-Est ». */
export const NORTHEAST_IDS = ['MA', 'RI', 'CT', 'NJ', 'DE', 'MD'] as const;

const text = (t: string): Subject => ({ kind: 'text', text: t });
const names = () => STATES.map((s) => s.nom);
const NO_HELP = '';

const kinds: Readonly<Record<string, QuestionKind<StateItem>>> = {
  etmap: {
    label: 'Trouvez sur la carte',
    map: 'show',
    help: 'Cliquez sur l\'État. L\'Alaska et Hawaï sont en bas à gauche. Molette ou boutons + / − pour zoomer, glisser pour déplacer.',
    answer: { kind: 'click' },
    subject: (s) => text(s.nom),
  },
  etnom: {
    label: 'Quel est l\'État en couleur sur la carte ?',
    map: 'lit',
    help: 'Zoomez avec + / − si l\'État est difficile à voir.',
    subject: () => ({ kind: 'none' }),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'État', right: (s) => s.nom, alt: (s) => s.alt, pool: names },
  },
  etcap: {
    label: 'Quelle est la capitale de cet État ?',
    map: 'none',
    help: NO_HELP,
    subject: (s) => text(s.nom),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom de la ville',
      right: (s) => s.capitale, alt: (s) => s.capitaleAlt, pool: () => STATES.map((s) => s.capitale),
    },
  },
  etville: {
    label: 'Cette ville est la capitale de quel État ?',
    map: 'none',
    help: NO_HELP,
    subject: (s) => text(s.capitale),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'État', right: (s) => s.nom, alt: (s) => s.alt, pool: names },
  },
  etcode: {
    label: 'Quel État porte cette abréviation ?',
    map: 'none',
    help: NO_HELP,
    subject: (s) => text(s.code),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'État', right: (s) => s.nom, alt: (s) => s.alt, pool: names },
  },
};

export const etats: GeoMapTheme<StateItem> = {
  typology: 'geo-map',
  map: USA_MAP,
  layer: { kind: 'area' },
  mapLabel: 'Carte des 50 États des États-Unis, avec l\'Alaska et Hawaï en médaillon',
  shortcut: { label: 'Nord-Est', aria: 'Zoomer sur les petits États du Nord-Est', ids: NORTHEAST_IDS },
  credit: 'Fond de carte : Natural Earth',
  id: 'etats',
  title: 'Géographie des États-Unis',
  tab: 'États-Unis',
  category: 'geo',
  intro: `Les ${STATES.length} États des États-Unis : où ils se trouvent, leur capitale et leur abréviation postale.`,
  items: STATES,
  kinds,
  settings: ['count'],
  modes: [
    { id: 'etcarte', title: 'Carte : trouver l\'État', kinds: ['etmap'], desc: 'On vous donne un nom, vous cliquez sur le bon État.', big: true },
    { id: 'etnom', title: 'Carte : nommer l\'État', kinds: ['etnom'], desc: 'Un État s\'allume sur la carte : quel est son nom ?' },
    { id: 'etcapitale', title: 'État → capitale', kinds: ['etcap'], example: [text('Texas'), text('Austin')] },
    { id: 'etville', title: 'Capitale → État', kinds: ['etville'], example: [text('Austin'), text('Texas')] },
    { id: 'etcode', title: 'Abréviation → État', kinds: ['etcode'], example: [text('TX'), text('Texas')] },
    { id: 'etmelange', title: 'Mélange', kinds: ['etmap', 'etnom', 'etcap', 'etville', 'etcode'], desc: 'Un peu de tout, au hasard, carte comprise.' },
  ],
  pool: () => STATES,
  fiche: (s) => ({
    kind: 'attributes',
    title: s.nom,
    rows: [{ label: 'Capitale', value: s.capitale }, { label: 'Abréviation', value: s.code }],
  }),
  pickedName: (s) => s.nom,
  hoverLabel: (s) => `${s.code} · ${s.nom}`,
  review: {
    title: 'Réviser les États',
    placeholder: 'Chercher un État, une capitale, une abréviation…',
    cardDesc: `La liste des ${STATES.length} États avec la carte, pour apprendre avant de jouer.`,
    columns: ['Code', 'État', 'Capitale'],
    hint: 'Cliquez sur une ligne ou sur la carte.',
    cells: (s) => [
      { text: s.code, style: 'num' },
      { text: s.nom, style: 'plain' },
      { text: s.capitale, style: 'plain' },
    ],
    searchKey: (s) => [s.nom, ...s.alt, s.capitale].map(canon).join(' ') + ' ' + s.code.toLowerCase(),
  },
};
