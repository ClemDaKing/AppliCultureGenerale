// Thème « Drapeaux » (typologie visual-ident) : drapeau → pays, pays → drapeau.
import data from '../../data/themes/pays.json';
import { canon } from '../normalize';
import type { Continent, CountryItem, GameOptions, QuestionKind, Subject, VisualIdentTheme } from '../types';

export const CONTINENTS: readonly Continent[] = ['Afrique', 'Amérique du Nord', 'Amérique du Sud', 'Asie', 'Europe', 'Océanie'];

function toContinent(s: string): Continent {
  const c = CONTINENTS.find((x) => x === s);
  if (!c) throw new Error(`Continent inconnu : ${s}`);
  return c;
}

export const COUNTRIES: readonly CountryItem[] = data.map((p) => ({
  kind: 'country',
  id: p.code,
  code: p.code,
  nom: p.nom,
  continent: toContinent(p.continent),
  capitale: p.capitale,
  alt: p.alt,
  capitaleAlt: p.capitaleAlt,
  ...(p.capitaleNote ? { capitaleNote: p.capitaleNote } : {}),
  monnaie: p.monnaie,
  monnaieAlt: p.monnaieAlt,
}));

const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));

/** Pays retenus : tous, ou ceux d'un continent. */
export function countryPool(opts: GameOptions): readonly CountryItem[] {
  return COUNTRIES.filter((c) => opts.continent === 'all' || c.continent === opts.continent);
}

/** Distracteurs plausibles : les pays du même continent parmi ceux retenus. */
function neighbours(it: CountryItem, opts: GameOptions): readonly CountryItem[] {
  return countryPool(opts).filter((c) => c.continent === it.continent);
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
const flag = (code: string): Subject => ({ kind: 'flag', code });

const kinds: Readonly<Record<string, QuestionKind<CountryItem>>> = {
  flag2name: {
    label: 'À quel pays appartient ce drapeau ?',
    map: 'none',
    help: '',
    subject: (c) => flag(c.code),
    answer: {
      kind: 'text', exact: false, placeholder: 'Nom du pays',
      right: (c) => c.nom, alt: (c) => c.alt,
      pool: (c, opts) => neighbours(c, opts).map((x) => x.nom),
    },
  },
  name2flag: {
    label: 'Quel est le drapeau de ce pays ?',
    map: 'none',
    help: '',
    subject: (c) => text(c.nom),
    answer: {
      kind: 'pick', display: 'flag',
      right: (c) => c.code,
      pool: (c, opts) => neighbours(c, opts).map((x) => x.code),
      label: (code) => byCode.get(code)?.nom ?? code,
    },
  },
};

export const drapeaux: VisualIdentTheme<CountryItem> = {
  typology: 'visual-ident',
  id: 'drapeaux',
  title: 'Drapeaux du monde',
  tab: 'Drapeaux',
  category: 'geo',
  intro: `${COUNTRIES.length} drapeaux, ceux des pays membres de l'ONU, du Vatican et de la Palestine. Commencez par un continent, puis élargissez au monde entier.`,
  items: COUNTRIES,
  kinds,
  settings: ['count', 'continent'],
  modes: [
    { id: 'drapeau', title: 'Drapeau → pays', kinds: ['flag2name'], desc: 'On vous montre un drapeau, vous trouvez le pays.', big: true },
    { id: 'pays2drapeau', title: 'Pays → drapeau', kinds: ['name2flag'], example: [text('France'), flag('fr')] },
    { id: 'drapmelange', title: 'Mélange', kinds: ['flag2name', 'name2flag'], desc: 'Les deux jeux des drapeaux, au hasard.' },
  ],
  pool: countryPool,
  fiche: (c) => ({ kind: 'country', code: c.code, nom: c.nom, continent: c.continent }),
  pickedName: (c) => c.nom,
  review: {
    title: 'Réviser les drapeaux',
    placeholder: 'Chercher un pays, un continent…',
    cardDesc: `Les ${COUNTRIES.length} drapeaux et leur pays, pour apprendre avant de jouer.`,
    columns: ['Drapeau', 'Pays', 'Continent'],
    hint: 'Cliquez sur une ligne ou sur un drapeau.',
    cells: (c) => [
      { text: c.code, style: 'flag' },
      { text: c.nom, style: 'strong' },
      { text: c.continent, style: 'plain' },
    ],
    searchKey: (c) => [c.nom, ...c.alt, c.continent].map(canon).join(' '),
  },
};
