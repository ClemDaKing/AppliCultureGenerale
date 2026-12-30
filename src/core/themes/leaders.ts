// Fabrique des thèmes « dirigeants successifs » (typologie chronology-timeline) :
// présidents, chanceliers, rois… Les textes viennent de la langue (core/i18n).
import { innerYears, spanOf, yearOf } from '../chrono';
import { acceptedNames, translated } from '../i18n/data';
import type { Locale } from '../i18n/locale';
import type { LocalePack } from '../i18n/pack';
import type { LeaderTexts } from '../i18n/texts';
import { canonFor } from '../normalize';
import { pick } from '../random';
import type { Category, ChronologyTimelineTheme, LeaderItem, QuestionKind, Subject, TextAnswer } from '../types';

/** Données brutes d'un dirigeant (JSON), avant ajout de `kind` et `id`. */
export type LeaderData = Omit<LeaderItem, 'kind' | 'id'>;

export interface LeaderConfig {
  readonly id: string;
  readonly locale: Locale;
  readonly texts: LeaderTexts;
  readonly category: Category;
  /** Préfixe des identifiants de mode (records `dep:best:<mode>`). */
  readonly prefix: string;
  /** Durée maximale d'une période en cours (borne sa fin sur la frise). */
  readonly maxYears: number;
  /** Dernière année couverte par les données : pas de question sur une année future. */
  readonly updated: number;
  readonly range: { readonly start: number; readonly end: number };
  readonly ticks: readonly number[];
  /** Noms saisis sans tolérance d'orthographe : « Louis XV » ne doit pas valoir « Louis XIV ». */
  readonly exactNames?: boolean;
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
const example = ([q, a]: readonly [string, string]) => [text(q), text(a)] as const;

export function toLeaders(data: readonly LeaderData[]): readonly LeaderItem[] {
  return data.map((p) => ({ kind: 'leader', id: String(p.rang), ...p }));
}

/** Les noms propres ne changent pas ; seuls les homonymes ont une précision, un nom court ou des variantes à traduire. */
export function leadersOf({ locale, names }: LocalePack, themeId: string, items: readonly LeaderItem[]): readonly LeaderItem[] {
  if (!names) return items;
  const own = names.leaders[themeId] ?? {};
  return items.map((it) => {
    if (!it.precision && !own[it.id]) return it;
    const { precision, court, alt } = translated(own, it.id, themeId);
    if (it.precision && !precision) throw new Error(`Précision manquante (${themeId}) : ${it.id}`);
    return { ...it, ...(it.precision ? { precision } : {}), court: court ?? it.court, alt: acceptedNames(locale, it.nom, alt, it.alt) };
  });
}

export function makeLeaderTheme(c: LeaderConfig, items: readonly LeaderItem[]): ChronologyTimelineTheme<LeaderItem> {
  const { texts: t, prefix: p } = c;
  const { questions: q, modes: m, review: r } = t;
  const span = (it: LeaderItem) => spanOf(it.debut, it.fin, c.maxYears);
  /** Nom affiché comme sujet : précisé quand deux entrées portent le même nom. */
  const label = (it: LeaderItem) => (it.precision ? `${it.nom} (${it.precision})` : it.nom);
  const years = (it: LeaderItem) => innerYears(span(it)).filter((y) => y <= c.updated);
  const next = (it: LeaderItem) => items.find((x) => x.rang === it.rang + 1);
  const last = items[items.length - 1];
  const first = items[0];
  const help = t.help(first ? yearOf(first.debut) : c.range.start, !last || last.fin === null ? null : yearOf(last.fin));

  /** Réponse : un nom (tolérance d'orthographe, noms courts acceptés). */
  const nameAnswer = (target: (it: LeaderItem) => LeaderItem): TextAnswer<LeaderItem> => ({
    kind: 'text', exact: c.exactNames ?? false, placeholder: t.namePlaceholder,
    right: (it) => target(it).nom,
    alt: (it) => target(it).alt,
    pool: () => items.map((it) => it.nom),
  });

  const kinds: Readonly<Record<string, QuestionKind<LeaderItem>>> = {
    place: { label: q.place, map: 'show', help, answer: { kind: 'click' }, subject: (it) => text(label(it)) },
    mute: { label: q.mute, map: 'lit', help, subject: () => ({ kind: 'none' }), answer: nameAnswer((it) => it) },
    annee: {
      label: q.annee, map: 'none', help: '',
      subject: (it, rng) => text(String(pick(rng, years(it)))),
      eligible: (it) => years(it).length > 0,
      answer: nameAnswer((it) => it),
    },
    debut: {
      label: q.debut, map: 'none', help: '',
      subject: (it) => text(label(it)),
      answer: {
        kind: 'text', exact: true, placeholder: t.yearPlaceholder,
        right: (it) => String(yearOf(it.debut)),
        alt: (it) => it.anneeAlt,
        pool: () => items.map((x) => String(yearOf(x.debut))),
      },
    },
    succ: {
      label: q.succ, map: 'none', help: '',
      subject: (it) => text(label(it)),
      eligible: (it) => next(it) !== undefined,
      answer: nameAnswer((it) => next(it) ?? it),
    },
  };

  const hasMandats = items.some((it) => it.mandats !== undefined);
  const hasDynastie = items.some((it) => it.dynastie !== undefined);

  return {
    typology: 'chronology-timeline',
    locale: c.locale,
    id: c.id,
    title: t.title,
    tab: t.tab,
    category: c.category,
    intro: t.intro(items.length),
    items,
    kinds,
    settings: items.length > 10 ? ['count'] : [],
    range: c.range,
    ticks: c.ticks,
    modes: [
      { id: `${p}frise`, title: m.frise.title, kinds: ['place'], desc: m.frise.desc, big: true },
      { id: `${p}muette`, title: m.muette.title, kinds: ['mute'], desc: m.muette.desc },
      { id: `${p}annee`, title: m.annee.title, kinds: ['annee'], example: example(m.annee.example) },
      { id: `${p}debut`, title: m.debut.title, kinds: ['debut'], example: example(m.debut.example) },
      { id: `${p}succ`, title: m.succ.title, kinds: ['succ'], example: example(m.succ.example) },
      { id: `${p}melange`, title: m.melange.title, kinds: ['place', 'mute', 'annee', 'debut', 'succ'], desc: m.melange.desc },
    ],
    pool: () => items,
    spanOf: span,
    barLabel: (it) => it.court,
    hoverLabel: (it) => `${label(it)} · ${t.period(it.debut, it.fin)}`,
    fiche: (it) => ({
      kind: 'leader',
      tag: t.tag(it.rang),
      nom: it.nom,
      details: [
        t.period(it.debut, it.fin),
        ...(it.mandats === undefined ? [] : [t.mandats(it.mandats)]),
        ...(it.dynastie === undefined ? [] : [it.dynastie]),
      ],
    }),
    pickedName: label,
    review: {
      title: r.title,
      placeholder: r.placeholder,
      cardDesc: r.cardDesc(items.length),
      columns: [r.columns.rang, r.columns.nom, r.columns.periode, ...(hasMandats ? [r.columns.mandats] : []), ...(hasDynastie ? [r.columns.dynastie] : [])],
      hint: r.hint,
      cells: (it) => [
        { text: String(it.rang), style: 'num' },
        { text: it.nom, style: 'strong' },
        { text: t.period(it.debut, it.fin), style: 'plain' },
        ...(hasMandats ? [{ text: String(it.mandats ?? ''), style: 'plain' } as const] : []),
        ...(hasDynastie ? [{ text: it.dynastie ?? '', style: 'plain' } as const] : []),
      ],
      searchKey: (it) =>
        [it.nom, ...it.alt, ...years(it).map(String), String(yearOf(it.debut)), it.dynastie ?? ''].map(canonFor(c.locale)).join(' '),
    },
  };
}
