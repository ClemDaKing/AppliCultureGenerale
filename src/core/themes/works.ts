// Fabrique des thèmes « œuvres » (typologie attribute-quiz) : films, chansons…
// Chaque œuvre a un titre, un auteur (réalisateur, interprète), une année, un pays et, pour un film, ses acteurs.
import { assertNever } from '../assertNever';
import type { Locale } from '../i18n/locale';
import type { WorkTexts } from '../i18n/texts';
import { canonFor } from '../normalize';
import type { AttributeField, AttributeQuizTheme, Category, FilmFilter, Mode, Subject, WorkItem } from '../types';
import { workKinds } from './workKinds';

/** Données brutes d'une œuvre (JSON), avant ajout de `kind`. */
export type WorkData = Omit<WorkItem, 'kind'>;

export interface WorkConfig {
  readonly id: string;
  readonly locale: Locale;
  readonly texts: WorkTexts;
  readonly category: Category;
  /** Préfixe des identifiants de mode (records `dep:best:<mode>`). */
  readonly prefix: string;
  /** Réglage « Films : tous, français, étrangers, primés » et ligne « Récompenses » de la fiche. */
  readonly filters?: boolean;
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
const example = ([q, a]: readonly [string, string]) => [text(q), text(a)] as const;

/** Œuvres classées par titre : un autre ordre (par année) trahirait la réponse en révision. */
export function sortByTitle(items: readonly WorkItem[], locale: Locale): readonly WorkItem[] {
  return [...items].sort((a, b) => a.titre.localeCompare(b.titre, locale));
}

export function toWorks(data: readonly WorkData[]): readonly WorkItem[] {
  return sortByTitle(data.map((w): WorkItem => ({ kind: 'oeuvre', ...w })), 'fr');
}

/** Une œuvre est française si la France est son premier pays (coproductions comprises). */
export const isFrench = (it: WorkItem) => it.pays.split(', ')[0] === 'France';

/** Œuvres retenues par le réglage « Films ». */
export function filterWorks(items: readonly WorkItem[], f: FilmFilter): readonly WorkItem[] {
  switch (f) {
    case 'all':
      return items;
    case 'fr':
      return items.filter(isFrench);
    case 'etranger':
      return items.filter((it) => !isFrench(it));
    case 'primes':
      return items.filter((it) => (it.prix?.length ?? 0) > 0);
    default:
      return assertNever(f);
  }
}

export function makeWorkTheme(c: WorkConfig, items: readonly WorkItem[]): AttributeQuizTheme<WorkItem> {
  const { texts: t, prefix: p } = c;
  const { labels, modes: m, review } = t;
  /** Rôles principaux ; une liste vide signale un film d'animation, une liste absente un film sans rôle retenu. */
  const actorsText = (it: WorkItem) => (it.acteurs === undefined ? '—' : it.acteurs.join(', ') || t.animation);
  const fields: readonly AttributeField<WorkItem>[] = [
    { label: labels.auteur, value: (it) => it.auteur },
    { label: labels.annee, value: (it) => String(it.annee) },
    ...(t.acteur ? [{ label: labels.acteurs, value: actorsText }] : []),
    { label: labels.pays, value: (it) => it.pays.split(', ').map(t.country).join(', ') },
    ...(c.filters ? [{ label: labels.prix, value: (it: WorkItem) => it.prix?.map(t.award).join(', ') ?? '—' }] : []),
  ];
  const kinds = workKinds(t, items);

  return {
    typology: 'attribute-quiz',
    locale: c.locale,
    id: c.id,
    title: t.title,
    tab: t.tab,
    category: c.category,
    intro: t.intro(items.length),
    items,
    kinds,
    settings: c.filters ? ['count', 'films'] : ['count'],
    heading: (it) => it.titre,
    fields,
    modes: [
      { id: `${p}auteur`, title: m.auteur.title, kinds: ['auteur'], desc: m.auteur.desc, big: true },
      { id: `${p}annee`, title: m.annee.title, kinds: ['annee'], example: example(m.annee.example) },
      { id: `${p}decennie`, title: m.decennie.title, kinds: ['decennie'], desc: m.decennie.desc },
      { id: `${p}oeuvre`, title: m.oeuvre.title, kinds: ['oeuvre'], example: example(m.oeuvre.example) },
      ...(t.acteur ? [{ id: `${p}acteur`, title: t.acteur.mode.title, kinds: ['acteur'], desc: t.acteur.mode.desc } satisfies Mode] : []),
      ...(t.pays ? [{ id: `${p}pays`, title: t.pays.mode.title, kinds: ['pays'], desc: t.pays.mode.desc } satisfies Mode] : []),
      { id: `${p}melange`, title: m.melange.title, kinds: Object.keys(kinds), desc: m.melange.desc },
    ],
    pool: (opts) => (c.filters ? filterWorks(items, opts.films) : items),
    fiche: (it) => ({ kind: 'attributes', title: it.titre, rows: fields.map((f) => ({ label: f.label, value: f.value(it) })) }),
    pickedName: (it) => it.titre,
    review: {
      title: review.title,
      placeholder: review.placeholder,
      cardDesc: review.cardDesc(items.length),
      // Les réponses restent cachées : le tableau ne montre que le titre, la fiche se retourne à gauche.
      columns: [review.column],
      hint: review.hint,
      hideFiche: true,
      cells: (it) => [{ text: it.titre, style: 'strong' }],
      searchKey: (it) => [it.titre, ...it.alt].map(canonFor(c.locale)).join(' '),
    },
  };
}
