// Fabrique des thèmes « dirigeants successifs » (typologie chronology-timeline) :
// présidents, chanceliers, rois… Les textes se déduisent des mots du rôle.
import { innerYears, periodLabel, spanOf, yearOf } from '../chrono';
import { canon } from '../normalize';
import { pick } from '../random';
import type { Category, ChronologyTimelineTheme, LeaderItem, QuestionKind, Subject, TextAnswer } from '../types';

/** Données brutes d'un dirigeant (JSON), avant ajout de `kind` et `id`. */
export type LeaderData = Omit<LeaderItem, 'kind' | 'id'>;

export interface LeaderWords {
  /** « président » */
  readonly one: string;
  /** « présidents » */
  readonly many: string;
  /** « président de la République » */
  readonly full: string;
  /** « sa présidence », « son règne » */
  readonly his: string;
  /** « une présidence », « un règne » */
  readonly block: string;
}

export interface LeaderConfig {
  readonly id: string;
  readonly title: string;
  readonly tab: string;
  readonly category: Category;
  readonly intro: string;
  readonly words: LeaderWords;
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
  /** Exemples des cartes de mode : [question, réponse]. */
  readonly examples: { readonly annee: readonly [string, string]; readonly debut: readonly [string, string]; readonly succ: readonly [string, string] };
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function toLeaders(data: readonly LeaderData[]): readonly LeaderItem[] {
  return data.map((p) => ({ kind: 'leader', id: String(p.rang), ...p }));
}

export function makeLeaderTheme(c: LeaderConfig, items: readonly LeaderItem[]): ChronologyTimelineTheme<LeaderItem> {
  const { words: w, prefix: p } = c;
  const span = (it: LeaderItem) => spanOf(it.debut, it.fin, c.maxYears);
  /** Nom affiché comme sujet : précisé quand deux entrées portent le même nom. */
  const label = (it: LeaderItem) => (it.precision ? `${it.nom} (${it.precision})` : it.nom);
  const years = (it: LeaderItem) => innerYears(span(it)).filter((y) => y <= c.updated);
  const next = (it: LeaderItem) => items.find((x) => x.rang === it.rang + 1);
  const allNames = () => items.map((it) => it.nom);
  const last = items[items.length - 1];
  const first = items[0];
  const help = `La frise va de ${first ? yearOf(first.debut) : c.range.start} à ${
    !last || last.fin === null ? 'aujourd\'hui' : yearOf(last.fin)
  } ; chaque bloc est ${w.block}.`;

  /** Réponse : un nom (tolérance d'orthographe, noms courts acceptés). */
  const nameAnswer = (target: (it: LeaderItem) => LeaderItem): TextAnswer<LeaderItem> => ({
    kind: 'text', exact: c.exactNames ?? false, placeholder: `Nom du ${w.one}`,
    right: (it) => target(it).nom,
    alt: (it) => target(it).alt,
    pool: allNames,
  });

  const kinds: Readonly<Record<string, QuestionKind<LeaderItem>>> = {
    place: {
      label: `Trouvez ${w.his} sur la frise`, map: 'show', help,
      answer: { kind: 'click' },
      subject: (it) => text(label(it)),
    },
    mute: {
      label: `Frise muette : qui était ${w.one} pendant la période en couleur ?`, map: 'lit', help,
      subject: () => ({ kind: 'none' }),
      answer: nameAnswer((it) => it),
    },
    annee: {
      label: `Qui était ${w.full} cette année-là ?`, map: 'none', help: '',
      subject: (it, rng) => text(String(pick(rng, years(it)))),
      eligible: (it) => years(it).length > 0,
      answer: nameAnswer((it) => it),
    },
    debut: {
      label: `En quelle année a commencé ${w.his} ?`, map: 'none', help: '',
      subject: (it) => text(label(it)),
      answer: {
        kind: 'text', exact: true, placeholder: 'Année, ex. : 1981',
        right: (it) => String(yearOf(it.debut)),
        alt: (it) => it.anneeAlt,
        pool: () => items.map((x) => String(yearOf(x.debut))),
      },
    },
    succ: {
      label: 'Qui lui a succédé ?', map: 'none', help: '',
      subject: (it) => text(label(it)),
      eligible: (it) => next(it) !== undefined,
      answer: nameAnswer((it) => next(it) ?? it),
    },
  };

  const hasMandats = items.some((it) => it.mandats !== undefined);
  const hasDynastie = items.some((it) => it.dynastie !== undefined);
  const mandats = (n: number) => (n > 1 ? `${n} mandats` : '1 mandat');
  const [ea, ed, es] = [c.examples.annee, c.examples.debut, c.examples.succ];

  return {
    typology: 'chronology-timeline',
    id: c.id,
    title: c.title,
    tab: c.tab,
    category: c.category,
    intro: c.intro,
    items,
    kinds,
    settings: items.length > 10 ? ['count'] : [],
    range: c.range,
    ticks: c.ticks,
    modes: [
      { id: `${p}frise`, title: 'Placer sur la frise', kinds: ['place'], desc: `On vous donne un ${w.one}, vous cliquez sur sa période.`, big: true },
      { id: `${p}muette`, title: 'Frise muette', kinds: ['mute'], desc: `Une période s'allume sur la frise vide : qui était ${w.one} ?` },
      { id: `${p}annee`, title: `Année → ${w.one}`, kinds: ['annee'], example: [text(ea[0]), text(ea[1])] },
      { id: `${p}debut`, title: `${cap(w.one)} → année`, kinds: ['debut'], example: [text(ed[0]), text(ed[1])] },
      { id: `${p}succ`, title: 'Qui lui a succédé ?', kinds: ['succ'], example: [text(es[0]), text(es[1])] },
      { id: `${p}melange`, title: 'Mélange', kinds: ['place', 'mute', 'annee', 'debut', 'succ'], desc: 'Un peu de tout, au hasard, frise comprise.' },
    ],
    pool: () => items,
    spanOf: span,
    barLabel: (it) => it.court,
    hoverLabel: (it) => `${label(it)} · ${periodLabel(it.debut, it.fin)}`,
    fiche: (it) => ({
      kind: 'leader',
      tag: `${cap(w.one)} n° ${it.rang}`,
      nom: it.nom,
      details: [
        periodLabel(it.debut, it.fin),
        ...(it.mandats === undefined ? [] : [mandats(it.mandats)]),
        ...(it.dynastie === undefined ? [] : [it.dynastie]),
      ],
    }),
    pickedName: label,
    review: {
      title: `Réviser les ${w.many}`,
      placeholder: 'Chercher un nom, une année…',
      cardDesc: `Les ${items.length} ${w.many} sur la frise, pour apprendre avant de jouer.`,
      columns: ['N°', cap(w.one), 'Période', ...(hasMandats ? ['Mandats'] : []), ...(hasDynastie ? ['Dynastie'] : [])],
      hint: 'Cliquez sur une ligne ou sur la frise.',
      cells: (it) => [
        { text: String(it.rang), style: 'num' },
        { text: it.nom, style: 'strong' },
        { text: periodLabel(it.debut, it.fin), style: 'plain' },
        ...(hasMandats ? [{ text: String(it.mandats ?? ''), style: 'plain' } as const] : []),
        ...(hasDynastie ? [{ text: it.dynastie ?? '', style: 'plain' } as const] : []),
      ],
      searchKey: (it) => [it.nom, ...it.alt, ...years(it).map(String), String(yearOf(it.debut)), it.dynastie ?? ''].map(canon).join(' '),
    },
  };
}
