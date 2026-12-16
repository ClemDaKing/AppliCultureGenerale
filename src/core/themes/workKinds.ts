// Types de question des thèmes « œuvres » : auteur, année, décennie, œuvre, acteur, pays.
import { canon } from '../normalize';
import type { QuestionKind, Subject, WorkItem } from '../types';

export interface WorkWords {
  /** « film », « chanson » */
  readonly work: string;
  readonly works: string;
  /** « Réalisateur », « Interprète » */
  readonly author: string;
  /** « Qui a réalisé ce film ? » */
  readonly authorQuestion: string;
  /** « En quelle année ce film est-il sorti ? » */
  readonly yearQuestion: string;
  /** « De quelle décennie date ce film ? » */
  readonly decadeQuestion: string;
  /** « Quel film a réalisé… » : le nom de l'auteur complète la phrase. */
  readonly workQuestion: string;
  /** « Titre du film » */
  readonly workPlaceholder: string;
  /** « Nom du réalisateur » */
  readonly authorPlaceholder: string;
  /** « De quel pays vient ce film ? » */
  readonly paysQuestion: string;
  /** Sujet de la question « pays » : le titre de l'œuvre, ou le nom de l'auteur. */
  readonly paysSubject: 'work' | 'author';
  /** « Qui joue dans ce film ? » ; absent : pas de question sur les acteurs. */
  readonly actorQuestion?: string;
}

const text = (t: string): Subject => ({ kind: 'text', text: t });
/** « Années 1980 » : décennie de l'année de sortie. */
export const decadeOf = (annee: number) => `Années ${Math.floor(annee / 10) * 10}`;

/** Les trois décennies de part et d'autre, dans les limites du siècle du cinéma. */
function neighbourDecades(annee: number): string[] {
  const d = Math.floor(annee / 10) * 10;
  return [-30, -20, -10, 10, 20, 30].map((k) => d + k).filter((x) => x >= 1900 && x <= 2020).map(decadeOf);
}

/** Pays unique (une coproduction ne fait pas l'objet d'une question). */
export const singleCountry = (it: WorkItem) => !it.pays.includes(',');

export function workKinds(w: WorkWords, items: readonly WorkItem[]): Readonly<Record<string, QuestionKind<WorkItem>>> {
  const countries = [...new Set(items.filter(singleCountry).map((x) => x.pays))];
  // Clés précalculées : comparer les auteurs reste rapide avec des centaines d'œuvres.
  const authorKey = new Map(items.map((x) => [x, canon(x.auteur)]));
  const keyOf = (x: WorkItem) => authorKey.get(x) ?? canon(x.auteur);
  const sameAuthor = (a: WorkItem, b: WorkItem) => keyOf(a) === keyOf(b);
  // Question « pays » posée sur l'auteur : une seule fois par auteur (sa première œuvre).
  const firstOfAuthor = (it: WorkItem) => items.find((x) => sameAuthor(x, it)) === it;
  const kinds: Record<string, QuestionKind<WorkItem>> = {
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
    decennie: {
      label: w.decadeQuestion, map: 'none', help: '',
      subject: (it) => text(it.titre),
      answer: {
        // Sans `exact`, « Années 1990 » passerait pour « Années 1980 » (une seule lettre d'écart).
        kind: 'text', exact: true, placeholder: 'Décennie, ex. : 1980',
        right: (it) => decadeOf(it.annee),
        alt: (it) => {
          const d = Math.floor(it.annee / 10) * 10;
          return [String(d), `${d}s`, `années ${String(d).slice(2)}`, String(d).slice(2)];
        },
        pool: (it) => neighbourDecades(it.annee),
      },
    },
    oeuvre: {
      label: w.workQuestion, map: 'none', help: '',
      subject: (it) => text(`${it.auteur} ?`),
      answer: {
        kind: 'text', exact: false, placeholder: w.workPlaceholder,
        right: (it) => it.titre,
        // Toute œuvre du même auteur est juste.
        alt: (it) => items.filter((x) => sameAuthor(x, it)).flatMap((x) => [x.titre, ...x.alt]),
        pool: (it) => items.filter((x) => !sameAuthor(x, it)).map((x) => x.titre),
      },
    },
    pays: {
      label: w.paysQuestion, map: 'none', help: '',
      subject: (it) => text(w.paysSubject === 'work' ? it.titre : it.auteur),
      eligible: (it) => singleCountry(it) && (w.paysSubject === 'work' || firstOfAuthor(it)),
      answer: {
        kind: 'text', exact: false, placeholder: 'Pays',
        right: (it) => it.pays,
        alt: (it) => (it.pays === 'États-Unis' ? ['USA'] : it.pays === 'Royaume-Uni' ? ['Grande-Bretagne', 'Angleterre', 'UK'] : []),
        pool: (it) => countries.filter((c) => c !== it.pays),
      },
    },
  };
  if (w.actorQuestion) {
    const actorsOf = (it: WorkItem) => it.acteurs ?? [];
    const allActors = [...new Map(items.flatMap(actorsOf).map((a) => [canon(a), a])).entries()];
    kinds.acteur = {
      label: w.actorQuestion, map: 'none', help: '',
      subject: (it) => text(it.titre),
      eligible: (it) => actorsOf(it).length > 0,
      answer: {
        // Tout rôle principal listé est juste ; les autres choix ne jouent pas dans le film.
        kind: 'text', exact: false, placeholder: 'Nom de l’acteur ou de l’actrice',
        right: (it) => actorsOf(it)[0] ?? '',
        alt: (it) => actorsOf(it),
        pool: (it) => {
          const own = new Set(actorsOf(it).map(canon));
          return allActors.filter(([key]) => !own.has(key)).map(([, a]) => a);
        },
      },
    };
  }
  return kinds;
}
