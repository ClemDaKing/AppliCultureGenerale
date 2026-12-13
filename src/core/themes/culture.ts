// Thème « Culture générale » (typologie attribute-quiz) : capitales, monnaies et continents des pays.
import { canon } from '../normalize';
import type { AttributeField, AttributeQuizTheme, CountryItem, GameOptions, QuestionKind, Subject, TextAnswer } from '../types';
import { CONTINENTS, COUNTRIES, countryPool } from './drapeaux';

const text = (t: string): Subject => ({ kind: 'text', text: t });

/** Valeurs d'un attribut chez les pays du même continent, parmi ceux retenus (distracteurs plausibles). */
function neighbourValues(get: (c: CountryItem) => string) {
  return (it: CountryItem, opts: GameOptions): readonly string[] =>
    countryPool(opts).filter((c) => c.continent === it.continent).map(get);
}

function answer(
  placeholder: string,
  right: (c: CountryItem) => string,
  alt: (c: CountryItem) => readonly string[],
  pool: (it: CountryItem, opts: GameOptions) => readonly string[] = neighbourValues(right),
): TextAnswer<CountryItem> {
  return { kind: 'text', exact: false, placeholder, right, alt, pool };
}

const kinds: Readonly<Record<string, QuestionKind<CountryItem>>> = {
  capitale: {
    label: 'Quelle est la capitale de ce pays ?',
    map: 'none', help: '',
    subject: (c) => text(c.nom),
    answer: answer('Nom de la capitale', (c) => c.capitale, (c) => c.capitaleAlt),
  },
  pays: {
    label: 'De quel pays est-ce la capitale ?',
    map: 'none', help: '',
    subject: (c) => text(c.capitale),
    /** Pas de question quand la capitale porte le nom du pays (Monaco, Djibouti…). */
    eligible: (c) => canon(c.capitale) !== canon(c.nom),
    answer: answer('Nom du pays', (c) => c.nom, (c) => c.alt),
  },
  monnaie: {
    label: 'Quelle est la monnaie de ce pays ?',
    map: 'none', help: '',
    subject: (c) => text(c.nom),
    answer: answer('Nom de la monnaie', (c) => c.monnaie, (c) => c.monnaieAlt),
  },
  continent: {
    label: 'Sur quel continent se trouve ce pays ?',
    map: 'none', help: '',
    subject: (c) => text(c.nom),
    answer: answer('Nom du continent', (c) => c.continent, () => [], () => CONTINENTS),
  },
};

const FIELDS: readonly AttributeField<CountryItem>[] = [
  { label: 'Capitale', value: (c) => c.capitale },
  { label: 'Monnaie', value: (c) => c.monnaie },
  { label: 'Continent', value: (c) => c.continent },
];

export const culture: AttributeQuizTheme<CountryItem> = {
  typology: 'attribute-quiz',
  id: 'culture',
  title: 'Culture générale',
  tab: 'Culture générale',
  intro: `Les ${COUNTRIES.length} pays du monde : leur capitale, leur monnaie et leur continent. Commencez par un continent, puis élargissez au monde entier.`,
  items: COUNTRIES,
  kinds,
  settings: ['count', 'continent'],
  heading: (c) => c.nom,
  fields: FIELDS,
  modes: [
    { id: 'cgcapitale', title: 'Pays → capitale', kinds: ['capitale'], desc: 'On vous donne un pays, vous trouvez sa capitale.', big: true },
    { id: 'cgpays', title: 'Capitale → pays', kinds: ['pays'], example: [text('Ottawa'), text('Canada')] },
    { id: 'cgmonnaie', title: 'Pays → monnaie', kinds: ['monnaie'], example: [text('Japon'), text('yen')] },
    { id: 'cgcontinent', title: 'Pays → continent', kinds: ['continent'], example: [text('Pérou'), text('Amérique du Sud')] },
    { id: 'cgmelange', title: 'Mélange', kinds: ['capitale', 'pays', 'monnaie', 'continent'], desc: 'Capitales, monnaies et continents, au hasard.' },
  ],
  pool: countryPool,
  fiche: (c) => ({ kind: 'attributes', title: c.nom, rows: FIELDS.map((f) => ({ label: f.label, value: f.value(c) })) }),
  pickedName: (c) => c.nom,
  review: {
    title: 'Réviser les pays du monde',
    placeholder: 'Chercher un pays, une capitale, une monnaie…',
    cardDesc: `Les ${COUNTRIES.length} pays, en fiches à retourner, pour apprendre avant de jouer.`,
    columns: ['Pays', 'Capitale', 'Monnaie', 'Continent'],
    hint: 'Cliquez sur une ligne du tableau.',
    cells: (c) => [
      { text: c.nom, style: 'strong' },
      { text: c.capitale, style: 'plain' },
      { text: c.monnaie, style: 'plain' },
      { text: c.continent, style: 'plain' },
    ],
    searchKey: (c) => [c.nom, ...c.alt, c.capitale, ...c.capitaleAlt, c.monnaie, ...c.monnaieAlt, c.continent].map(canon).join(' '),
  },
};
