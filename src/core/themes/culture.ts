// Thème « Culture générale » (typologie attribute-quiz) : capitales, monnaies et continents des pays.
import { acceptedNames } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import { canonFor } from '../normalize';
import type { AttributeField, AttributeQuizTheme, CountryItem, GameOptions, QuestionKind, Subject, TextAnswer } from '../types';
import { capitalNamesCountry, CONTINENTS, countriesOf, countryPool, neighbours } from './countries';

const text = (t: string): Subject => ({ kind: 'text', text: t });

export const makeCulture = perPack((pack: LocalePack): AttributeQuizTheme<CountryItem> => {
  const { labels, placeholders, continents, culture: t } = pack.texts.countries;
  const countries = countriesOf(pack);
  /** Ordre alphabétique : rangés par continent, le tableau et les fiches dévoileraient la réponse. */
  const items = [...countries].sort((a, b) => a.nom.localeCompare(b.nom, pack.locale));
  const continent = (c: CountryItem) => continents[c.continent];
  /** Valeurs d'un attribut chez les pays du même continent, parmi ceux retenus (distracteurs plausibles). */
  const neighbourValues = (get: (c: CountryItem) => string) => (it: CountryItem, opts: GameOptions) => neighbours(it, opts, countries).map(get);
  const answer = (
    placeholder: string,
    right: (c: CountryItem) => string,
    alt: (c: CountryItem) => readonly string[],
    pool: (it: CountryItem, opts: GameOptions) => readonly string[] = neighbourValues(right),
  ): TextAnswer<CountryItem> => ({ kind: 'text', exact: false, placeholder, right, alt, pool });

  const kinds: Readonly<Record<string, QuestionKind<CountryItem>>> = {
    capitale: {
      label: t.questions.capitale, map: 'none', help: '',
      subject: (c) => text(c.nom),
      answer: answer(placeholders.capital, (c) => c.capitale, (c) => c.capitaleAlt),
    },
    pays: {
      label: t.questions.pays, map: 'none', help: '',
      subject: (c) => text(c.capitale),
      eligible: (c) => !capitalNamesCountry(c),
      answer: answer(placeholders.country, (c) => c.nom, (c) => c.alt),
    },
    monnaie: {
      label: t.questions.monnaie, map: 'none', help: '',
      subject: (c) => text(c.nom),
      answer: answer(
        placeholders.currency, (c) => c.monnaie, (c) => c.monnaieAlt,
        // Une monnaie acceptée en saisie n'est pas un mauvais choix : le dollar américain au Panama.
        (c, opts) => neighbourValues((x) => x.monnaie)(c, opts).filter((m) => !c.monnaieAlt.includes(m)),
      ),
    },
    continent: {
      label: t.questions.continent, map: 'none', help: '',
      subject: (c) => text(c.nom),
      answer: answer(placeholders.continent, continent, (c) => acceptedNames(pack.locale, continent(c), undefined, [FR.texts.countries.continents[c.continent]]), () => CONTINENTS.map((c) => continents[c])),
    },
  };

  const fields: readonly AttributeField<CountryItem>[] = [
    { label: labels.capital, value: (c) => (c.capitaleNote ? `${c.capitale} (${c.capitaleNote})` : c.capitale) },
    { label: labels.currency, value: (c) => c.monnaie },
    { label: labels.continent, value: continent },
  ];
  const { cgcapitale, cgpays, cgmonnaie, cgcontinent, cgmelange } = t.modes;
  const example = ([q, a]: readonly [string, string]) => [text(q), text(a)] as const;

  return {
    typology: 'attribute-quiz',
    locale: pack.locale,
    id: 'culture',
    title: t.title,
    tab: t.title,
    category: 'culture',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count', 'continent'],
    heading: (c) => c.nom,
    fields,
    modes: [
      { id: 'cgcapitale', title: cgcapitale.title, kinds: ['capitale'], desc: cgcapitale.desc, big: true },
      { id: 'cgpays', title: cgpays.title, kinds: ['pays'], example: example(cgpays.example) },
      { id: 'cgmonnaie', title: cgmonnaie.title, kinds: ['monnaie'], example: example(cgmonnaie.example) },
      { id: 'cgcontinent', title: cgcontinent.title, kinds: ['continent'], example: example(cgcontinent.example) },
      { id: 'cgmelange', title: cgmelange.title, kinds: ['capitale', 'pays', 'monnaie', 'continent'], desc: cgmelange.desc },
    ],
    pool: (opts) => countryPool(opts, countries),
    fiche: (c) => ({ kind: 'attributes', title: c.nom, rows: fields.map((f) => ({ label: f.label, value: f.value(c) })) }),
    pickedName: (c) => c.nom,
    review: {
      title: t.review.title,
      placeholder: t.review.placeholder,
      cardDesc: t.review.cardDesc(items.length),
      // Les réponses restent cachées : le tableau ne montre que le pays, la fiche se retourne à gauche.
      columns: [labels.flag, labels.country],
      hint: t.review.hint,
      hideFiche: true,
      cells: (c) => [
        { text: c.code, style: 'flag' },
        { text: c.nom, style: 'strong' },
      ],
      searchKey: (c) => [c.nom, ...c.alt].map(canonFor(pack.locale)).join(' '),
    },
  };
});

export const culture = makeCulture(FR);
