// Fabrique des thèmes « œuvres » (typologie attribute-quiz) : films, chansons…
// Chaque œuvre a un titre, un auteur (réalisateur, interprète) et une année.
import { canon } from '../normalize';
import type { AttributeField, AttributeQuizTheme, Category, QuestionKind, Subject, WorkItem } from '../types';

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
  readonly words: {
    /** « film », « chanson » */
    readonly work: string;
    readonly works: string;
    /** « Réalisateur », « Interprète » */
    readonly author: string;
    /** « Qui a réalisé ce film ? » */
    readonly authorQuestion: string;
    /** « En quelle année ce film est-il sorti ? » */
    readonly yearQuestion: string;
    /** « Citez un film de ce réalisateur » */
    readonly workQuestion: string;
    /** « Titre du film » */
    readonly workPlaceholder: string;
    /** « Nom du réalisateur » */
    readonly authorPlaceholder: string;
  };
  /** Exemples des cartes de mode : [question, réponse]. */
  readonly examples: { readonly annee: readonly [string, string]; readonly oeuvre: readonly [string, string] };
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Œuvres classées par titre : un autre ordre (par année) trahirait la réponse en révision. */
export function toWorks(data: readonly WorkData[]): readonly WorkItem[] {
  return data.map((w): WorkItem => ({ kind: 'oeuvre', ...w })).sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
}

export function makeWorkTheme(c: WorkConfig, items: readonly WorkItem[]): AttributeQuizTheme<WorkItem> {
  const { words: w, prefix: p } = c;
  const sameAuthor = (a: WorkItem, b: WorkItem) => canon(a.auteur) === canon(b.auteur);

  const fields: readonly AttributeField<WorkItem>[] = [
    { label: w.author, value: (it) => it.auteur },
    { label: 'Année', value: (it) => String(it.annee) },
  ];

  const kinds: Readonly<Record<string, QuestionKind<WorkItem>>> = {
    auteur: {
      label: w.authorQuestion, map: 'none', help: '',
      subject: (it) => text(it.titre),
      answer: {
        kind: 'text', exact: false, placeholder: w.authorPlaceholder,
        right: (it) => it.auteur,
        alt: (it) => it.auteurAlt,
        pool: (it) => items.filter((x) => !sameAuthor(x, it)).map((x) => x.auteur),
      },
    },
    annee: {
      label: w.yearQuestion, map: 'none', help: '',
      subject: (it) => text(it.titre),
      answer: {
        kind: 'text', exact: true, placeholder: 'Année, ex. : 1985',
        right: (it) => String(it.annee),
        alt: () => [],
        pool: () => items.map((x) => String(x.annee)),
      },
    },
    oeuvre: {
      label: w.workQuestion, map: 'none', help: '',
      subject: (it) => text(it.auteur),
      answer: {
        kind: 'text', exact: false, placeholder: w.workPlaceholder,
        right: (it) => it.titre,
        // Toute œuvre du même auteur est juste.
        alt: (it) => items.filter((x) => sameAuthor(x, it)).flatMap((x) => [x.titre, ...x.alt]),
        pool: (it) => items.filter((x) => !sameAuthor(x, it)).map((x) => x.titre),
      },
    },
  };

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
    settings: ['count'],
    heading: (it) => it.titre,
    fields,
    modes: [
      { id: `${p}auteur`, title: `${cap(w.work)} → ${w.author.toLowerCase()}`, kinds: ['auteur'], desc: `On vous donne un titre, vous trouvez son ${w.author.toLowerCase()}.`, big: true },
      { id: `${p}annee`, title: `${cap(w.work)} → année`, kinds: ['annee'], example: [text(ea[0]), text(ea[1])] },
      { id: `${p}oeuvre`, title: `${w.author} → ${w.work}`, kinds: ['oeuvre'], example: [text(eo[0]), text(eo[1])] },
      { id: `${p}melange`, title: 'Mélange', kinds: ['auteur', 'annee', 'oeuvre'], desc: `${cap(w.author)}s, années et titres, au hasard.` },
    ],
    pool: () => items,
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
