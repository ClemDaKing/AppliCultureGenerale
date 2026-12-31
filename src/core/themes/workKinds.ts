// Types de question des thèmes « œuvres » : auteur, année, décennie, œuvre, acteur, pays de l'auteur.
import type { WorkTexts } from '../i18n/texts';
import { canon } from '../normalize';
import type { QuestionKind, Subject, WorkItem } from '../types';

const text = (t: string): Subject => ({ kind: 'text', text: t });
/** Décennie de l'année de sortie : 1980 pour 1985. */
const decadeOf = (annee: number) => Math.floor(annee / 10) * 10;

/** Les trois décennies de part et d'autre, dans les limites du siècle du cinéma. */
function neighbourDecades(annee: number): number[] {
  const d = decadeOf(annee);
  return [-30, -20, -10, 10, 20, 30].map((k) => d + k).filter((x) => x >= 1900 && x <= 2020);
}

/** Pays unique (une coproduction ne fait pas l'objet d'une question). */
export const singleCountry = (it: WorkItem) => !it.pays.includes(',');

export function workKinds(t: WorkTexts, items: readonly WorkItem[]): Readonly<Record<string, QuestionKind<WorkItem>>> {
  const { questions: q, placeholders: p } = t;
  const countries = [...new Set(items.filter(singleCountry).map((x) => x.pays))];
  // Clés précalculées : comparer les auteurs reste rapide avec des centaines d'œuvres.
  const authorKey = new Map(items.map((x) => [x, canon(x.auteur)]));
  const keyOf = (x: WorkItem) => authorKey.get(x) ?? canon(x.auteur);
  const sameAuthor = (a: WorkItem, b: WorkItem) => keyOf(a) === keyOf(b);
  /** `x` est une œuvre de l'auteur de `it`, y compris un duo dont il est accepté seul : « Tout oublier » pour Angèle. */
  const accepted = new Map(items.map((x) => [x, new Set([x.auteur, ...x.auteurAlt].map(canon))]));
  const madeBy = (x: WorkItem, it: WorkItem) => accepted.get(x)?.has(keyOf(it)) ?? sameAuthor(x, it);
  // Question « pays » : une seule fois par auteur (sa première œuvre).
  const firstOfAuthor = (it: WorkItem) => items.find((x) => sameAuthor(x, it)) === it;
  const kinds: Record<string, QuestionKind<WorkItem>> = {
    auteur: {
      label: q.auteur, map: 'none', help: '',
      subject: (it) => text(it.titre),
      answer: {
        kind: 'text', exact: false, placeholder: p.auteur,
        right: (it) => it.auteur,
        alt: (it) => it.auteurAlt,
        pool: (it) => items.filter((x) => !madeBy(it, x)).map((x) => x.auteur),
      },
    },
    annee: {
      label: q.annee, map: 'none', help: '',
      subject: (it) => text(it.titre),
      answer: {
        kind: 'text', exact: true, placeholder: p.annee,
        right: (it) => String(it.annee),
        alt: () => [],
        pool: () => items.map((x) => String(x.annee)),
      },
    },
    decennie: {
      label: q.decennie, map: 'none', help: '',
      subject: (it) => text(it.titre),
      answer: {
        // Sans `exact`, « Années 1990 » passerait pour « Années 1980 » (une seule lettre d'écart).
        kind: 'text', exact: true, placeholder: p.decennie,
        right: (it) => t.decade(decadeOf(it.annee)),
        alt: (it) => t.decadeAlt(decadeOf(it.annee)),
        pool: (it) => neighbourDecades(it.annee).map(t.decade),
      },
    },
    oeuvre: {
      label: q.oeuvre, map: 'none', help: '',
      subject: (it) => text(t.ofAuthor(it.auteur)),
      answer: {
        kind: 'text', exact: false, placeholder: p.oeuvre,
        right: (it) => it.titre,
        // Toute œuvre du même auteur est juste.
        alt: (it) => items.filter((x) => madeBy(x, it)).flatMap((x) => [x.titre, ...x.alt]),
        pool: (it) => items.filter((x) => !madeBy(x, it)).map((x) => x.titre),
      },
    },
  };
  const { pays, acteur } = t;
  if (pays) {
    kinds.pays = {
      label: pays.question, map: 'none', help: '',
      subject: (it) => text(it.auteur),
      eligible: (it) => singleCountry(it) && firstOfAuthor(it),
      answer: {
        kind: 'text', exact: false, placeholder: pays.placeholder,
        right: (it) => t.country(it.pays),
        alt: (it) => pays.alt(it.pays),
        pool: (it) => countries.filter((c) => c !== it.pays).map(t.country),
      },
    };
  }
  if (acteur) {
    const actorsOf = (it: WorkItem) => it.acteurs ?? [];
    const allActors = [...new Map(items.flatMap(actorsOf).map((a) => [canon(a), a])).entries()];
    kinds.acteur = {
      label: acteur.question, map: 'none', help: '',
      subject: (it) => text(it.titre),
      eligible: (it) => actorsOf(it).length > 0,
      answer: {
        // Tout rôle principal listé est juste ; les autres choix ne jouent pas dans le film.
        kind: 'text', exact: false, placeholder: acteur.placeholder,
        right: (it) => actorsOf(it)[0] ?? '',
        alt: (it) => [...actorsOf(it), ...(it.acteursAlt ?? [])],
        pool: (it) => {
          const own = new Set(actorsOf(it).map(canon));
          return allActors.filter(([key]) => !own.has(key)).map(([, a]) => a);
        },
      },
    };
  }
  return kinds;
}
