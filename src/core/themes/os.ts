// Thème « Os du corps » (typologie geo-map) : le squelette humain sert de carte, chaque os est une zone.
import data from '../../data/themes/os.json';
import { BODY_MAP } from '../geo';
import { canon } from '../normalize';
import type { BoneItem, GeoMapTheme, QuestionKind, Subject } from '../types';

export const BONES: readonly BoneItem[] = data.map((b) => ({ kind: 'os', ...b }));

const text = (t: string): Subject => ({ kind: 'text', text: t });
const names = () => BONES.map((b) => b.nom);

const kinds: Readonly<Record<string, QuestionKind<BoneItem>>> = {
  osmap: {
    label: 'Trouvez cet os sur le squelette',
    map: 'show',
    help: 'Cliquez sur l\'os, à gauche ou à droite. Molette ou boutons + / − pour zoomer, glisser pour déplacer.',
    answer: { kind: 'click' },
    subject: (b) => text(b.nom),
  },
  osnom: {
    label: 'Quel est l\'os en couleur sur le squelette ?',
    map: 'lit',
    help: 'Zoomez avec + / − si l\'os est difficile à voir.',
    subject: () => ({ kind: 'none' }),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'os', right: (b) => b.nom, alt: (b) => b.alt, pool: names },
  },
  osdesc: {
    label: 'De quel os s\'agit-il ?',
    map: 'none',
    help: '',
    subject: (b) => text(b.desc),
    answer: { kind: 'text', exact: false, placeholder: 'Nom de l\'os', right: (b) => b.nom, alt: (b) => b.alt, pool: names },
  },
};

export const os: GeoMapTheme<BoneItem> = {
  typology: 'geo-map',
  map: BODY_MAP,
  layer: { kind: 'area' },
  mapLabel: 'Squelette humain vu de face',
  credit: 'Dessin : LadyofHats (domaine public)',
  id: 'os',
  title: 'Os du corps humain',
  tab: 'Os du corps',
  category: 'sciences',
  intro: `${BONES.length} os et groupes d'os du squelette : où ils se trouvent et comment ils s'appellent.`,
  items: BONES,
  kinds,
  settings: ['count'],
  modes: [
    { id: 'oscarte', title: 'Squelette : trouver l\'os', kinds: ['osmap'], desc: 'On vous donne un nom, vous cliquez sur le bon os.', big: true },
    { id: 'osnom', title: 'Squelette : nommer l\'os', kinds: ['osnom'], desc: 'Un os s\'allume sur le squelette : comment s\'appelle-t-il ?' },
    { id: 'osdesc', title: 'Description → os', kinds: ['osdesc'], example: [text('Os de la cuisse'), text('Fémur')] },
    { id: 'osmelange', title: 'Mélange', kinds: ['osmap', 'osnom', 'osdesc'], desc: 'Les trois jeux du squelette, au hasard.' },
  ],
  pool: () => BONES,
  fiche: (b) => ({ kind: 'attributes', title: b.nom, rows: [{ label: 'En bref', value: b.desc }] }),
  pickedName: (b) => b.nom,
  hoverLabel: (b) => b.nom,
  review: {
    title: 'Réviser les os',
    placeholder: 'Chercher un os…',
    cardDesc: `Les ${BONES.length} os avec le squelette, pour apprendre avant de jouer.`,
    columns: ['Os', 'En bref'],
    hint: 'Cliquez sur une ligne ou sur le squelette.',
    cells: (b) => [
      { text: b.nom, style: 'strong' },
      { text: b.desc, style: 'plain' },
    ],
    searchKey: (b) => [b.nom, ...b.alt, b.desc].map(canon).join(' '),
  },
};
