// Fabrique des thèmes « œuvres » (typologie attribute-quiz) : films, chansons…
// Chaque œuvre a un titre, un auteur (réalisateur, interprète), une année, un pays et, pour un film, ses acteurs.
import { assertNever } from '../assertNever';
import { canon } from '../normalize';
import type { AttributeField, AttributeQuizTheme, Category, FilmFilter, Mode, Subject, WorkItem } from '../types';
import { workKinds, type WorkWords } from './workKinds';

/** Données brutes d'une œuvre (JSON), avant ajout de `kind`. */
export type WorkData = Omit<WorkItem, 'kind'>;

export interface WorkConfig {
  readonly id: string;
  readonly title: string;
  readonly tab: string;
  readonly category: Category;
  readonly intro: string;
  /** Préfixe des identifiants de mode (records `dep:best:<mode>`). */
  readonly prefix: string;
  readonly words: WorkWords;
  /** Réglage « Films : tous, français, étrangers, primés » et ligne « Récompenses » de la fiche. */
  readonly filters?: boolean;
  /** Exemples des cartes de mode : [question, réponse]. */
  readonly examples: { readonly annee: readonly [string, string]; readonly oeuvre: readonly [string, string] };
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
/** Rôles principaux ; une liste vide signale un film d'animation, une liste absente un film sans rôle retenu. */
const actorsText = (it: WorkItem) => (it.acteurs === undefined ? '—' : it.acteurs.join(', ') || 'Film d\u2019animation');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Œuvres classées par titre : un autre ordre (par année) trahirait la réponse en révision. */
export function toWorks(data: readonly WorkData[]): readonly WorkItem[] {
  return data.map((w): WorkItem => ({ kind: 'oeuvre', ...w })).sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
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
  const { words: w, prefix: p } = c;
  const fields: readonly AttributeField<WorkItem>[] = [
    { label: w.author, value: (it) => it.auteur },
    { label: 'Année', value: (it) => String(it.annee) },
    ...(w.actorQuestion ? [{ label: 'Acteurs', value: actorsText }] : []),
    { label: 'Pays', value: (it) => it.pays },
    ...(c.filters ? [{ label: 'Récompenses', value: (it: WorkItem) => it.prix?.join(', ') ?? '—' }] : []),
  ];
  const kinds = workKinds(w, items);
  const author = w.author.toLowerCase();

  const [ea, eo] = [c.examples.annee, c.examples.oeuvre];
  return {
    typology: 'attribute-quiz',
    id: c.id,
    title: c.title,
    tab: c.tab,
    category: c.category,
    intro: c.intro,
    items,
    kinds,
    settings: c.filters ? ['count', 'films'] : ['count'],
    heading: (it) => it.titre,
    fields,
    modes: [
      { id: `${p}auteur`, title: `${cap(w.work)} → ${author}`, kinds: ['auteur'], desc: `On vous donne un titre, vous trouvez son ${author}.`, big: true },
      { id: `${p}annee`, title: `${cap(w.work)} → année`, kinds: ['annee'], example: [text(ea[0]), text(ea[1])] },
      { id: `${p}decennie`, title: `${cap(w.work)} → décennie`, kinds: ['decennie'], desc: 'Plus facile que l\u2019année exacte : les années 1960, 1970, 1980…' },
      { id: `${p}oeuvre`, title: `${w.author} → ${w.work}`, kinds: ['oeuvre'], example: [text(eo[0]), text(eo[1])] },
      ...(w.actorQuestion
        ? [{ id: `${p}acteur`, title: `${cap(w.work)} → acteur ou actrice`, kinds: ['acteur'], desc: 'Qui tient l\u2019un des rôles principaux ?' } satisfies Mode]
        : []),
      w.paysSubject === 'work'
        ? { id: `${p}pays`, title: `${cap(w.work)} → pays`, kinds: ['pays'], desc: `Le pays d\u2019origine du ${w.work}.` }
        : { id: `${p}pays`, title: `${w.author} → pays`, kinds: ['pays'], desc: `Le pays d\u2019origine de l\u2019${author}.` },
      { id: `${p}melange`, title: 'Mélange', kinds: Object.keys(kinds), desc: 'Toutes les questions, au hasard.' },
    ],
    pool: (opts) => (c.filters ? filterWorks(items, opts.films) : items),
    fiche: (it) => ({ kind: 'attributes', title: it.titre, rows: fields.map((f) => ({ label: f.label, value: f.value(it) })) }),
    pickedName: (it) => it.titre,
    review: {
      title: `Réviser les ${w.works}`,
      placeholder: 'Chercher un titre…',
      cardDesc: `Les ${items.length} ${w.works}, en fiches à retourner, pour apprendre avant de jouer.`,
      // Les réponses restent cachées : le tableau ne montre que le titre, la fiche se retourne à gauche.
      columns: ['Titre'],
      hint: 'Cliquez sur une ligne du tableau, puis révélez les réponses sur la fiche.',
      hideFiche: true,
      cells: (it) => [{ text: it.titre, style: 'strong' }],
      searchKey: (it) => [it.titre, ...it.alt].map(canon).join(' '),
    },
  };
}
