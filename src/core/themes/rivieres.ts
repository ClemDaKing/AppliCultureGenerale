// Thème « Fleuves et rivières » : 4 modes, types rmap, rname, rdest.
import data from '../../data/themes/rivieres.json';
import { FRANCE_MAP } from '../geo';
import { canon, capitalize } from '../normalize';
import type { GameOptions, GeoMapTheme, QuestionKind, RivItem, Subject } from '../types';

interface Sea {
  readonly label: string;
  readonly alt: readonly string[];
  readonly river?: boolean;
}
const SEAS: Readonly<Record<string, Sea>> = data.seas;
const GRANDS: readonly string[] = data.grands;
/** Les quatre mers, dans l'ordre du prototype (distracteurs des fleuves). */
const SEA_KEYS = ['atl', 'man', 'med', 'nord'] as const;

export const RIVS: readonly RivItem[] = data.rivers.map((r) => {
  const sea = SEAS[r.dest];
  return {
    kind: 'riv',
    id: r.key,
    key: r.key,
    nom: r.nom,
    art: r.art,
    label: r.art + r.nom,
    dest: r.dest,
    note: r.note,
    big: GRANDS.includes(r.key),
    fleuve: sea !== undefined && !sea.river,
  };
});

const byKey = new Map(RIVS.map((r) => [r.key, r]));

/** Petites rivières dessous, grands fleuves dessus (tri stable, comme le prototype). */
const DRAW_ORDER = [...RIVS].sort((a, b) => Number(a.fleuve) - Number(b.fleuve) || Number(a.big) - Number(b.big));

/** « la Loire », « la mer du Nord »… : là où se jette le cours d'eau. */
export function destLabel(r: RivItem): string {
  const label = SEAS[r.dest]?.label ?? byKey.get(r.dest)?.label;
  if (label === undefined) throw new Error(`Destination inconnue : ${r.dest}`);
  return label;
}

/** Cours d'eau retenus : tous, ou seulement les 5 grands fleuves. */
export function rivPool(opts: GameOptions): readonly RivItem[] {
  return RIVS.filter((r) => !opts.grands || r.big);
}

const text = (t: string): Subject => ({ kind: 'text', text: t });

const kinds: Readonly<Record<string, QuestionKind<RivItem>>> = {
  rmap: {
    label: 'Trouvez ce cours d\'eau',
    map: 'show',
    help: 'Choisissez la ligne bleue. Boutons + / − pour zoomer, glisser pour déplacer.',
    answer: { kind: 'click' },
    subject: (r) => text(r.label),
  },
  rname: {
    label: 'Quel est le cours d\'eau en couleur sur la carte ?',
    map: 'lit',
    help: 'Zoomez avec + / − si le cours d\'eau est difficile à voir.',
    subject: () => ({ kind: 'none' }),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom du cours d\'eau',
      right: (r) => r.label, alt: () => [],
      pool: (_r, opts) => rivPool(opts).map((x) => x.label),
    },
  },
  rdest: {
    label: 'Où se jette ce cours d\'eau ?',
    map: 'none',
    help: '',
    subject: (r) => text(capitalize(r.label) + ' se jette dans…'),
    answer: {
      kind: 'text', exact: false, placeholder: 'Un cours d\'eau ou une mer',
      right: destLabel,
      alt: (r) => SEAS[r.dest]?.alt ?? [],
      pool: (r) => r.fleuve
        ? SEA_KEYS.map((k) => SEAS[k]?.label ?? k)
        // Un affluent n'est pas proposé comme sa propre embouchure. Écart voulu avec le prototype.
        : RIVS.filter((x) => !x.fleuve && x.dest !== r.key).map(destLabel),
    },
  },
};

export const rivieres: GeoMapTheme<RivItem> = {
  typology: 'geo-map',
  locale: 'fr',
  map: FRANCE_MAP,
  layer: {
    kind: 'line',
    order: DRAW_ORDER.map((r) => r.key),
    big: new Set(RIVS.filter((r) => r.big).map((r) => r.key)),
    mini: RIVS.filter((r) => r.fleuve || r.big).map((r) => r.key),
  },
  mapLabel: 'Carte des fleuves et rivières de France',
  credit: 'Cours d\'eau © contributeurs OpenStreetMap',
  id: 'riv',
  title: 'Géographie de France',
  tab: 'Fleuves et rivières',
  category: 'geo',
  intro: `${RIVS.length} fleuves et rivières : où ils coulent et où ils se jettent. Un fleuve se jette dans la mer, une rivière se jette dans un autre cours d'eau.`,
  items: RIVS,
  kinds,
  settings: ['count', 'grands'],
  modes: [
    { id: 'rcarte', title: 'Carte : trouver le cours d\'eau', kinds: ['rmap'], desc: 'On vous donne un nom, vous choisissez la bonne ligne bleue.', big: true },
    { id: 'rnom', title: 'Carte : nommer le cours d\'eau', kinds: ['rname'], desc: 'Un cours d\'eau s\'allume sur la carte : quel est son nom ?' },
    { id: 'rdest', title: 'Où se jette-t-il ?', kinds: ['rdest'], example: [text('la Saône'), text('le Rhône')] },
    { id: 'rmelange', title: 'Mélange', kinds: ['rmap', 'rname', 'rdest'], desc: 'Les trois jeux des cours d\'eau, au hasard.' },
  ],
  pool: rivPool,
  fiche: (r) => ({ kind: 'riv', fleuve: r.fleuve, title: capitalize(r.label), dest: destLabel(r), note: r.note }),
  pickedName: (r) => r.label,
  hoverLabel: (r) => capitalize(r.label),
  review: {
    title: 'Réviser les cours d\'eau',
    placeholder: 'Chercher un cours d\'eau…',
    cardDesc: `Les ${RIVS.length} cours d'eau et où ils se jettent, avec la carte.`,
    columns: ['Cours d\'eau', 'Type', 'Se jette dans'],
    hint: 'Choisissez une ligne ou un cours d\'eau de la carte.',
    cells: (r) => [
      { text: r.nom, style: 'strong' },
      { text: r.fleuve ? 'fleuve' : 'rivière', style: 'plain' },
      { text: destLabel(r), style: 'plain' },
    ],
    searchKey: (r) => [r.nom, destLabel(r)].map(canon).join(' '),
  },
};
