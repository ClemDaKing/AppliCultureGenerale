// Textes français des thèmes « dirigeants successifs », déduits des mots du rôle.
import { periodLabel } from '../../chrono';
import { capitalize } from '../../normalize';
import type { LeaderTexts, Pair } from '../texts';

export interface LeaderWords {
  readonly title: string;
  readonly tab: string;
  intro(n: number): string;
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
  /** Exemples des cartes de mode : [question, réponse]. */
  readonly examples: { readonly annee: Pair; readonly debut: Pair; readonly succ: Pair };
}

export function leaderTexts(w: LeaderWords): LeaderTexts {
  return {
    title: w.title,
    tab: w.tab,
    intro: w.intro,
    help: (from, to) => `La frise va de ${from} à ${to ?? 'aujourd\'hui'} ; chaque bloc est ${w.block}.`,
    namePlaceholder: `Nom du ${w.one}`,
    yearPlaceholder: 'Année, ex. : 1981',
    questions: {
      place: `Trouvez ${w.his} sur la frise`,
      mute: `Frise muette : qui était ${w.one} pendant la période en couleur ?`,
      annee: `Qui était ${w.full} cette année-là ?`,
      debut: `En quelle année a commencé ${w.his} ?`,
      succ: 'Qui lui a succédé ?',
    },
    modes: {
      frise: { title: 'Placer sur la frise', desc: `On vous donne un ${w.one}, vous choisissez sa période.` },
      muette: { title: 'Frise muette', desc: `Une période s'allume sur la frise vide : qui était ${w.one} ?` },
      annee: { title: `Année → ${w.one}`, example: w.examples.annee },
      debut: { title: `${capitalize(w.one)} → année`, example: w.examples.debut },
      succ: { title: 'Qui lui a succédé ?', example: w.examples.succ },
      melange: { title: 'Mélange', desc: 'Un peu de tout, au hasard, frise comprise.' },
    },
    tag: (rang) => `${capitalize(w.one)} n° ${rang}`,
    mandats: (n) => (n > 1 ? `${n} mandats` : '1 mandat'),
    period: periodLabel,
    review: {
      title: `Réviser les ${w.many}`,
      placeholder: 'Chercher un nom, une année…',
      cardDesc: (n) => `Les ${n} ${w.many} sur la frise, pour apprendre avant de jouer.`,
      columns: { rang: 'N°', nom: capitalize(w.one), periode: 'Période', mandats: 'Mandats', dynastie: 'Dynastie' },
      hint: 'Choisissez une ligne ou une période de la frise.',
    },
  };
}

export const presidentsUs = leaderTexts({
  title: 'Présidents des États-Unis',
  tab: 'Présidents US',
  intro: (n) => `Les ${n} présidences des États-Unis, de George Washington à Donald Trump : leur ordre et leurs dates. Grover Cleveland et Donald Trump, élus pour deux mandats non consécutifs, apparaissent deux fois.`,
  one: 'président',
  many: 'présidents',
  full: 'président des États-Unis',
  his: 'sa présidence',
  block: 'une présidence',
  examples: { annee: ['1962', 'Kennedy'], debut: ['Lincoln', '1861'], succ: ['Obama', 'Trump'] },
});

export const chanceliers = leaderTexts({
  title: 'Chanceliers allemands',
  tab: 'Chanceliers',
  intro: (n) => `Les ${n} chanceliers de la République fédérale d'Allemagne, de Konrad Adenauer à Friedrich Merz : leur ordre et leurs dates. L'intérim de Walter Scheel (1974) n'est pas compté.`,
  one: 'chancelier',
  many: 'chanceliers',
  full: 'chancelier fédéral',
  his: 'sa chancellerie',
  block: 'une chancellerie',
  examples: { annee: ['1990', 'Kohl'], debut: ['Merkel', '2005'], succ: ['Brandt', 'Schmidt'] },
});
