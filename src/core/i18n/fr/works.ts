// Textes français des thèmes « œuvres » (films, chansons), déduits des mots de l'œuvre.
import { capitalize } from '../../normalize';
import type { Pair, WorkTexts } from '../texts';

export interface WorkWords {
  readonly title: string;
  intro(n: number): string;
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
  /** « De quel pays vient cet interprète ? » ; absent : pas de question sur le pays. */
  readonly paysQuestion?: string;
  /** « Qui joue dans ce film ? » ; absent : pas de question sur les acteurs. */
  readonly actorQuestion?: string;
  /** Exemples des cartes de mode : [question, réponse]. */
  readonly examples: { readonly annee: Pair; readonly oeuvre: Pair };
}

/** Autres noms acceptés d'un pays. */
function countryAlt(id: string): readonly string[] {
  if (id === 'États-Unis') return ['USA'];
  return id === 'Royaume-Uni' ? ['Grande-Bretagne', 'Angleterre', 'UK'] : [];
}

export function workTexts(w: WorkWords): WorkTexts {
  const author = w.author.toLowerCase();
  const work = capitalize(w.work);
  return {
    title: w.title,
    tab: w.title,
    intro: w.intro,
    questions: { auteur: w.authorQuestion, annee: w.yearQuestion, decennie: w.decadeQuestion, oeuvre: w.workQuestion },
    ofAuthor: (name) => `${name}\u00a0?`,
    placeholders: { auteur: w.authorPlaceholder, annee: 'Année, ex. : 1985', decennie: 'Décennie, ex. : 1980', oeuvre: w.workPlaceholder },
    decade: (d) => `Années ${d}`,
    decadeAlt: (d) => [String(d), `${d}s`, `années ${String(d).slice(2)}`, String(d).slice(2)],
    labels: { auteur: w.author, annee: 'Année', acteurs: 'Acteurs', pays: 'Pays', prix: 'Récompenses' },
    animation: 'Film d’animation',
    country: (id) => id,
    award: (id) => id,
    ...(w.actorQuestion
      ? {
          acteur: {
            question: w.actorQuestion,
            placeholder: 'Nom de l’acteur ou de l’actrice',
            mode: { title: `${work} → acteur ou actrice`, desc: 'Qui tient l’un des rôles principaux ?' },
          },
        }
      : {}),
    ...(w.paysQuestion
      ? {
          pays: {
            question: w.paysQuestion,
            placeholder: 'Pays',
            alt: countryAlt,
            mode: { title: `${w.author} → pays`, desc: `Le pays d’origine de l’${author}.` },
          },
        }
      : {}),
    modes: {
      auteur: { title: `${work} → ${author}`, desc: `On vous donne un titre, vous trouvez son ${author}.` },
      annee: { title: `${work} → année`, example: w.examples.annee },
      decennie: { title: `${work} → décennie`, desc: 'Plus facile que l’année exacte : les années 1960, 1970, 1980…' },
      oeuvre: { title: `${w.author} → ${w.work}`, example: w.examples.oeuvre },
      melange: { title: 'Mélange', desc: 'Toutes les questions, au hasard.' },
    },
    review: {
      title: `Réviser les ${w.works}`,
      placeholder: 'Chercher un titre…',
      cardDesc: (n) => `Les ${n} ${w.works}, en fiches à retourner, pour apprendre avant de jouer.`,
      column: 'Titre',
      hint: 'Cliquez sur une ligne du tableau, puis révélez les réponses sur la fiche.',
    },
  };
}

export const cinema = workTexts({
  title: 'Cinéma',
  intro: (n) => `${n} films qui ont marqué l'histoire du cinéma, dont tous les Oscars du meilleur film, toutes les Palmes d'or et tous les César du meilleur film. Réglage : films français, étrangers ou primés.`,
  work: 'film',
  works: 'films',
  author: 'Réalisateur',
  authorQuestion: 'Qui a réalisé ce film ?',
  yearQuestion: 'En quelle année ce film est-il sorti ?',
  decadeQuestion: 'De quelle décennie date ce film ?',
  workQuestion: 'Quel film a réalisé…',
  workPlaceholder: 'Titre du film',
  authorPlaceholder: 'Nom du réalisateur',
  actorQuestion: 'Qui joue dans ce film ?',
  examples: { annee: ['Titanic', '1997'], oeuvre: ['Hitchcock', 'Psychose'] },
});
