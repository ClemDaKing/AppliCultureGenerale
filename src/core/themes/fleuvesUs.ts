// Thème « Fleuves américains » (geo-map, couche de lignes sur la carte des États-Unis) :
// où ils coulent et où ils se jettent. Même mécanique que les fleuves de France.
import data from '../../data/themes/fleuves-us.json';
import { USA_MAP } from '../geo';
import { canon, capitalize } from '../normalize';
import type { GeoMapTheme, QuestionKind, RivItem, Subject } from '../types';

interface Sea {
  readonly label: string;
  readonly alt: readonly string[];
}
const SEAS: Readonly<Record<string, Sea>> = data.seas;

export const US_RIVERS: readonly RivItem[] = data.rivers.map((r) => ({
  kind: 'riv',
  id: r.key,
  key: r.key,
  nom: r.nom,
  art: r.art,
  label: r.art + r.nom,
  dest: r.dest,
  note: r.note,
  big: data.grands.includes(r.key),
  fleuve: r.dest in SEAS,
}));

const byKey = new Map(US_RIVERS.map((r) => [r.key, r]));

/** « le Mississippi », « le golfe du Mexique »… : là où se jette le cours d'eau. */
export function usDestLabel(r: RivItem): string {
  const label = SEAS[r.dest]?.label ?? byKey.get(r.dest)?.label;
  if (label === undefined) throw new Error(`Destination inconnue : ${r.dest}`);
  return label;
}

/** Petites rivières dessous, grands fleuves dessus. */
const DRAW_ORDER = [...US_RIVERS].sort((a, b) => Number(a.fleuve) - Number(b.fleuve) || Number(a.big) - Number(b.big));

const text = (t: string): Subject => ({ kind: 'text', text: t });

const kinds: Readonly<Record<string, QuestionKind<RivItem>>> = {
  fumap: {
    label: 'Cliquez sur ce cours d\'eau',
    map: 'show',
    help: 'Cliquez sur la ligne bleue. Molette ou boutons + / − pour zoomer, glisser pour déplacer.',
    answer: { kind: 'click' },
    subject: (r) => text(r.label),
  },
  funame: {
    label: 'Quel est le cours d\'eau en couleur sur la carte ?',
    map: 'lit',
    help: 'Zoomez avec + / − si le cours d\'eau est difficile à voir.',
    subject: () => ({ kind: 'none' }),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom du cours d\'eau',
      right: (r) => r.label, alt: () => [], pool: () => US_RIVERS.map((x) => x.label),
    },
  },
  fudest: {
    label: 'Où se jette ce cours d\'eau ?',
    map: 'none',
    help: '',
    subject: (r) => text(capitalize(r.label) + ' se jette dans…'),
    answer: {
      kind: 'text', exact: false, placeholder: 'Un cours d\'eau, un golfe ou un océan',
      right: usDestLabel,
      alt: (r) => SEAS[r.dest]?.alt ?? [],
      pool: (r) => r.fleuve
        ? Object.values(SEAS).map((s) => s.label)
        : US_RIVERS.filter((x) => !x.fleuve).map(usDestLabel),
    },
  },
};

export const fleuvesUs: GeoMapTheme<RivItem> = {
  typology: 'geo-map',
  map: USA_MAP,
  layer: {
    kind: 'line',
    order: DRAW_ORDER.map((r) => r.key),
    big: new Set(US_RIVERS.filter((r) => r.big).map((r) => r.key)),
    mini: US_RIVERS.filter((r) => r.fleuve || r.big).map((r) => r.key),
  },
  mapLabel: 'Carte des grands fleuves et rivières des États-Unis',
  credit: 'Fond de carte et cours d\'eau : Natural Earth',
  id: 'fleuvesus',
  title: 'Fleuves des États-Unis',
  tab: 'Fleuves américains',
  category: 'geo',
  intro: `${US_RIVERS.length} grands cours d'eau des États-Unis : où ils coulent et où ils se jettent. Un fleuve se jette dans la mer, une rivière se jette dans un autre cours d'eau.`,
  items: US_RIVERS,
  kinds,
  settings: ['count'],
  modes: [
    { id: 'fucarte', title: 'Carte : trouver le cours d\'eau', kinds: ['fumap'], desc: 'On vous donne un nom, vous cliquez sur la bonne ligne bleue.', big: true },
    { id: 'funom', title: 'Carte : nommer le cours d\'eau', kinds: ['funame'], desc: 'Un cours d\'eau s\'allume sur la carte : quel est son nom ?' },
    { id: 'fudest', title: 'Où se jette-t-il ?', kinds: ['fudest'], example: [text('le Missouri'), text('le Mississippi')] },
    { id: 'fumelange', title: 'Mélange', kinds: ['fumap', 'funame', 'fudest'], desc: 'Les trois jeux des cours d\'eau, au hasard.' },
  ],
  pool: () => US_RIVERS,
  fiche: (r) => ({ kind: 'riv', fleuve: r.fleuve, title: capitalize(r.label), dest: usDestLabel(r), note: r.note }),
  pickedName: (r) => r.label,
  hoverLabel: (r) => capitalize(r.label),
  review: {
    title: 'Réviser les fleuves américains',
    placeholder: 'Chercher un cours d\'eau…',
    cardDesc: `Les ${US_RIVERS.length} cours d'eau et où ils se jettent, avec la carte.`,
    columns: ['Cours d\'eau', 'Type', 'Se jette dans'],
    hint: 'Cliquez sur une ligne ou sur la carte.',
    cells: (r) => [
      { text: r.nom, style: 'strong' },
      { text: r.fleuve ? 'fleuve' : 'rivière', style: 'plain' },
      { text: usDestLabel(r), style: 'plain' },
    ],
    searchKey: (r) => [r.nom, usDestLabel(r)].map(canon).join(' '),
  },
};
