// Thème « Drapeaux » (typologie visual-ident) : drapeau → pays, pays → drapeau.
import { FR, perPack, type LocalePack } from '../i18n/pack';
import { canonFor } from '../normalize';
import type { CountryItem, QuestionKind, Subject, VisualIdentTheme } from '../types';
import { countriesOf, countryPool, neighbours } from './countries';

export { CONTINENTS, COUNTRIES, countryPool } from './countries';

const text = (t: string): Subject => ({ kind: 'text', text: t });
const flag = (code: string): Subject => ({ kind: 'flag', code });

export const makeDrapeaux = perPack((pack: LocalePack): VisualIdentTheme<CountryItem> => {
  const { labels, placeholders, continents, drapeaux: t } = pack.texts.countries;
  const items = countriesOf(pack);
  const byCode = new Map(items.map((c) => [c.code, c]));
  const { drapeau, pays2drapeau, drapmelange } = t.modes;

  const kinds: Readonly<Record<string, QuestionKind<CountryItem>>> = {
    flag2name: {
      label: t.questions.flag2name, map: 'none', help: '',
      subject: (c) => flag(c.code),
      answer: {
        kind: 'text', exact: false, placeholder: placeholders.country,
        right: (c) => c.nom, alt: (c) => c.alt,
        pool: (c, opts) => neighbours(c, opts, items).map((x) => x.nom),
      },
    },
    name2flag: {
      label: t.questions.name2flag, map: 'none', help: '',
      subject: (c) => text(c.nom),
      answer: {
        kind: 'pick', display: 'flag',
        right: (c) => c.code,
        pool: (c, opts) => neighbours(c, opts, items).map((x) => x.code),
        label: (code) => byCode.get(code)?.nom ?? code,
      },
    },
  };

  return {
    typology: 'visual-ident',
    locale: pack.locale,
    id: 'drapeaux',
    title: t.title,
    tab: t.tab,
    category: 'geo',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count', 'continent'],
    modes: [
      { id: 'drapeau', title: drapeau.title, kinds: ['flag2name'], desc: drapeau.desc, big: true },
      { id: 'pays2drapeau', title: pays2drapeau.title, kinds: ['name2flag'], example: [text(pays2drapeau.example), flag('fr')] },
      { id: 'drapmelange', title: drapmelange.title, kinds: ['flag2name', 'name2flag'], desc: drapmelange.desc },
    ],
    pool: (opts) => countryPool(opts, items),
    fiche: (c) => ({ kind: 'country', code: c.code, nom: c.nom, continent: continents[c.continent] }),
    pickedName: (c) => c.nom,
    review: {
      title: t.review.title,
      placeholder: t.review.placeholder,
      cardDesc: t.review.cardDesc(items.length),
      columns: [labels.flag, labels.country, labels.continent],
      hint: t.review.hint,
      cells: (c) => [
        { text: c.code, style: 'flag' },
        { text: c.nom, style: 'strong' },
        { text: continents[c.continent], style: 'plain' },
      ],
      searchKey: (c) => [c.nom, ...c.alt, continents[c.continent]].map(canonFor(pack.locale)).join(' '),
    },
  };
});

export const drapeaux = makeDrapeaux(FR);
