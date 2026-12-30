// Thème « États-Unis » (typologie geo-map) : les 50 États, leur capitale et leur abréviation postale.
import data from '../../data/themes/etats.json';
import { USA_MAP } from '../geo';
import { acceptedNames, translated } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import { canonFor } from '../normalize';
import type { GeoMapTheme, QuestionKind, StateItem, Subject, TextAnswer } from '../types';

const byName = (locale: string) => (a: StateItem, b: StateItem) => a.nom.localeCompare(b.nom, locale);

export const STATES: readonly StateItem[] = data.map((s) => ({ kind: 'etat' as const, id: s.code, ...s })).sort(byName('fr'));

/** Petits États de la côte Est, visés par le bouton « Nord-Est ». */
export const NORTHEAST_IDS = ['MA', 'RI', 'CT', 'NJ', 'DE', 'MD'] as const;

function statesOf({ locale, names }: LocalePack): readonly StateItem[] {
  if (!names) return STATES;
  return STATES.map((s): StateItem => {
    const t = translated(names.states, s.code, 'État');
    return {
      ...s,
      nom: t.nom,
      alt: acceptedNames(locale, t.nom, t.alt, [s.nom, ...s.alt]),
      capitale: t.capitale,
      capitaleAlt: acceptedNames(locale, t.capitale, [], [s.capitale, ...s.capitaleAlt]),
    };
  }).sort(byName(locale));
}

const text = (t: string): Subject => ({ kind: 'text', text: t });

export const makeEtats = perPack((pack: LocalePack): GeoMapTheme<StateItem> => {
  const { questions: q, help, modes, labels, review, ...t } = pack.texts.etats;
  const items = statesOf(pack);
  const example = ([a, b]: readonly [string, string]) => [text(a), text(b)] as const;
  const stateAnswer: TextAnswer<StateItem> = {
    kind: 'text', exact: false, placeholder: t.statePlaceholder,
    right: (s) => s.nom, alt: (s) => s.alt, pool: () => items.map((s) => s.nom),
  };

  const kinds: Readonly<Record<string, QuestionKind<StateItem>>> = {
    etmap: { label: q.etmap, map: 'show', help: help.etmap, answer: { kind: 'click' }, subject: (s) => text(s.nom) },
    etnom: { label: q.etnom, map: 'lit', help: help.etnom, subject: () => ({ kind: 'none' }), answer: stateAnswer },
    etcap: {
      label: q.etcap, map: 'none', help: '',
      subject: (s) => text(s.nom),
      answer: {
        kind: 'text', exact: false, placeholder: t.cityPlaceholder,
        right: (s) => s.capitale, alt: (s) => s.capitaleAlt, pool: () => items.map((s) => s.capitale),
      },
    },
    etville: { label: q.etville, map: 'none', help: '', subject: (s) => text(s.capitale), answer: stateAnswer },
    etcode: { label: q.etcode, map: 'none', help: '', subject: (s) => text(s.code), answer: stateAnswer },
  };

  return {
    typology: 'geo-map',
    locale: pack.locale,
    map: { ...USA_MAP, whole: t.whole },
    layer: { kind: 'area' },
    mapLabel: t.mapLabel,
    shortcut: { ...t.shortcut, ids: NORTHEAST_IDS },
    credit: t.credit,
    id: 'etats',
    title: t.title,
    tab: t.tab,
    category: 'geo',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count'],
    modes: [
      { id: 'etcarte', title: modes.etcarte.title, kinds: ['etmap'], desc: modes.etcarte.desc, big: true },
      { id: 'etnom', title: modes.etnom.title, kinds: ['etnom'], desc: modes.etnom.desc },
      { id: 'etcapitale', title: modes.etcapitale.title, kinds: ['etcap'], example: example(modes.etcapitale.example) },
      { id: 'etville', title: modes.etville.title, kinds: ['etville'], example: example(modes.etville.example) },
      { id: 'etcode', title: modes.etcode.title, kinds: ['etcode'], example: example(modes.etcode.example) },
      { id: 'etmelange', title: modes.etmelange.title, kinds: ['etmap', 'etnom', 'etcap', 'etville', 'etcode'], desc: modes.etmelange.desc },
    ],
    pool: () => items,
    fiche: (s) => ({
      kind: 'attributes',
      title: s.nom,
      rows: [{ label: labels.capital, value: s.capitale }, { label: labels.code, value: s.code }],
    }),
    pickedName: (s) => s.nom,
    hoverLabel: (s) => `${s.code} · ${s.nom}`,
    review: {
      title: review.title,
      placeholder: review.placeholder,
      cardDesc: review.cardDesc(items.length),
      columns: [review.columns.code, review.columns.state, review.columns.capital],
      hint: review.hint,
      cells: (s) => [
        { text: s.code, style: 'num' },
        { text: s.nom, style: 'plain' },
        { text: s.capitale, style: 'plain' },
      ],
      searchKey: (s) => [s.nom, ...s.alt, s.capitale].map(canonFor(pack.locale)).join(' ') + ' ' + s.code.toLowerCase(),
    },
  };
});

export const etats = makeEtats(FR);
