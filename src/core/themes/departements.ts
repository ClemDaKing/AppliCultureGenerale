// Thème « Départements » : 6 modes, types map, num2nom, nom2num, nom2pref, pref2nom.
import data from '../../data/themes/departements.json';
import { FRANCE_MAP, PARIS_IDS } from '../geo';
import { canon } from '../normalize';
import type { DepItem, GeoMapTheme, QuestionKind, Subject } from '../types';

export const DEPS: readonly DepItem[] = data.map((d) => ({
  kind: 'dep',
  id: d.num,
  num: d.num,
  nom: d.nom,
  pref: d.pref,
  alt: d.alt,
  dom: d.num.length === 3,
}));

const text = (t: string): Subject => ({ kind: 'text', text: t });
const plate = (num: string): Subject => ({ kind: 'plate', num });
const NO_HELP = '';

const kinds: Readonly<Record<string, QuestionKind<DepItem>>> = {
  map: {
    label: 'Trouvez sur la carte',
    map: 'show',
    help: 'Choisissez le département. Boutons + / − pour zoomer, glisser pour déplacer.',
    answer: { kind: 'click' },
    subject: (d) => text(d.nom),
    eligible: (d) => !d.dom,
  },
  num2nom: {
    label: 'Quel département porte ce numéro ?',
    map: 'none',
    help: NO_HELP,
    subject: (d) => plate(d.num),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom du département',
      right: (d) => d.nom, alt: () => [], pool: () => DEPS.map((x) => x.nom),
    },
  },
  nom2num: {
    label: 'Quel est le numéro de ce département ?',
    map: 'none',
    help: NO_HELP,
    subject: (d) => text(d.nom),
    answer: {
      kind: 'text', exact: true, placeholder: 'Ex. : 09 ou 2A',
      right: (d) => d.num, alt: () => [], pool: () => DEPS.map((x) => x.num),
    },
  },
  nom2pref: {
    label: 'Quelle est la préfecture de ce département ?',
    map: 'none',
    help: NO_HELP,
    subject: (d) => text(d.nom),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom de la ville',
      right: (d) => d.pref, alt: (d) => d.alt, pool: () => DEPS.map((x) => x.pref),
    },
  },
  pref2nom: {
    label: 'Cette ville est la préfecture de quel département ?',
    map: 'none',
    help: NO_HELP,
    subject: (d) => text(d.pref),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom du département',
      right: (d) => d.nom, alt: () => [], pool: () => DEPS.map((x) => x.nom),
    },
  },
};

export const departements: GeoMapTheme<DepItem> = {
  typology: 'geo-map',
  locale: 'fr',
  map: FRANCE_MAP,
  layer: { kind: 'area' },
  mapLabel: 'Carte des départements de France métropolitaine',
  shortcut: { label: 'Paris', aria: 'Zoomer sur Paris', ids: PARIS_IDS },
  id: 'dep',
  title: 'Géographie de France',
  tab: 'Départements',
  category: 'geo',
  intro: `${DEPS.length} départements, leur numéro et leur préfecture. Choisissez un jeu, faites une série, puis rejouez vos erreurs jusqu'à les connaître par cœur.`,
  items: DEPS,
  kinds,
  settings: ['count', 'dom'],
  modes: [
    { id: 'carte', title: 'Carte', kinds: ['map'], desc: 'On vous donne un nom, vous choisissez le bon département.', big: true },
    { id: 'num2nom', title: 'Numéro → département', kinds: ['num2nom'], example: [plate('09'), text('Ariège')] },
    { id: 'nom2num', title: 'Département → numéro', kinds: ['nom2num'], example: [text('Ariège'), plate('09')] },
    { id: 'nom2pref', title: 'Département → préfecture', kinds: ['nom2pref'], example: [text('Ariège'), text('Foix')] },
    { id: 'pref2nom', title: 'Préfecture → département', kinds: ['pref2nom'], example: [text('Foix'), text('Ariège')] },
    { id: 'melange', title: 'Mélange', kinds: ['map', 'num2nom', 'nom2num', 'nom2pref', 'pref2nom'], desc: 'Un peu de tout, au hasard, carte comprise.' },
  ],
  pool: (opts) => DEPS.filter((d) => opts.dom || !d.dom),
  fiche: (d) => ({ kind: 'dep', num: d.num, nom: d.nom, pref: d.pref, dom: d.dom }),
  pickedName: (d) => d.nom,
  pickedTag: (d) => plate(d.num),
  hoverLabel: (d) => `${d.num} · ${d.nom}`,
  review: {
    title: 'Réviser les départements',
    placeholder: 'Chercher un numéro, un nom, une ville…',
    cardDesc: `La liste des ${DEPS.length} départements avec la carte, pour apprendre avant de jouer.`,
    columns: ['N°', 'Département', 'Préfecture'],
    hint: 'Choisissez une ligne ou un département de la carte.',
    note: (d) => (d.dom ? 'Département d\'outre-mer, il n\'apparaît pas sur la carte.' : null),
    cells: (d) => [
      { text: d.num, style: 'num' },
      { text: d.nom, style: 'plain' },
      { text: d.pref, style: 'plain' },
    ],
    searchKey: (d) => [d.num, d.nom, d.pref].map(canon).join(' ') + ' ' + d.num.toLowerCase(),
  },
};
