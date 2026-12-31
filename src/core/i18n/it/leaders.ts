// Textes italiens des thèmes « dirigeants successifs », déduits des mots du rôle.
import { yearOf } from '../../chrono';
import { capitalize } from '../../normalize';
import type { LeaderTexts, Pair } from '../texts';

interface Words {
  readonly title: string;
  readonly tab: string;
  intro(n: number): string;
  /** « presidente », et son pluriel. */
  readonly one: string;
  readonly many: string;
  /** « presidente degli Stati Uniti » */
  readonly full: string;
  /** « una presidenza », « un cancellierato » */
  readonly aBlock: string;
  /** « la sua presidenza », « il suo cancellierato » */
  readonly itsBlock: string;
  readonly examples: { readonly annee: Pair; readonly debut: Pair; readonly succ: Pair };
}

function leaderTexts(w: Words): LeaderTexts {
  return {
    title: w.title,
    tab: w.tab,
    intro: w.intro,
    help: (from, to) => `La linea del tempo va dal ${from} ${to === null ? 'a oggi' : `al ${to}`}; ogni blocco è ${w.aBlock}.`,
    namePlaceholder: `Nome del ${w.one}`,
    yearPlaceholder: 'Anno, p. es. 1981',
    questions: {
      place: `Trova ${w.itsBlock} sulla linea del tempo`,
      mute: `Linea muta: chi era ${w.one} nel periodo evidenziato?`,
      annee: `Chi era ${w.full} in quell'anno?`,
      debut: `In che anno è cominciato il suo mandato da ${w.one}?`,
      succ: 'Chi è venuto subito dopo?',
    },
    modes: {
      frise: { title: 'Colloca sulla linea del tempo', desc: `Ricevi un ${w.one} e scegli il suo periodo.` },
      muette: { title: 'Linea muta', desc: `Si illumina un periodo sulla linea vuota: chi era ${w.one}?` },
      annee: { title: `Anno → ${w.one}`, example: w.examples.annee },
      debut: { title: `${capitalize(w.one)} → anno`, example: w.examples.debut },
      succ: { title: 'Chi è venuto dopo?', example: w.examples.succ },
      melange: { title: 'Misto', desc: "Un po' di tutto, a caso, linea del tempo compresa." },
    },
    tag: (rang) => `${capitalize(w.one)} n. ${rang}`,
    mandats: (n) => (n === 1 ? '1 mandato' : `${n} mandati`),
    period: (debut, fin) => (fin === null ? `dal ${yearOf(debut)}` : `${yearOf(debut)} – ${yearOf(fin)}`),
    review: {
      title: `Ripassa i ${w.many}`,
      placeholder: 'Cerca un nome, un anno…',
      cardDesc: (n) => `I ${n} ${w.many} sulla linea del tempo, per imparare prima di giocare.`,
      columns: { rang: 'N.', nom: capitalize(w.one), periode: 'Periodo', mandats: 'Mandati', dynastie: 'Dinastia' },
      hint: 'Scegli una riga o un periodo della linea del tempo.',
    },
  };
}

export const presidentsUs = leaderTexts({
  title: 'Presidenti degli Stati Uniti',
  tab: 'Presidenti degli Stati Uniti',
  intro: (n) => `Le ${n} presidenze degli Stati Uniti, da George Washington a Donald Trump: l'ordine e le date. Grover Cleveland e Donald Trump, eletti per due mandati non consecutivi, compaiono due volte.`,
  one: 'presidente',
  many: 'presidenti',
  full: 'presidente degli Stati Uniti',
  aBlock: 'una presidenza',
  itsBlock: 'la sua presidenza',
  examples: { annee: ['1962', 'Kennedy'], debut: ['Lincoln', '1861'], succ: ['Obama', 'Trump'] },
});

export const chanceliers = leaderTexts({
  title: 'Cancellieri della Germania',
  tab: 'Cancellieri tedeschi',
  intro: (n) => `I ${n} cancellieri della Repubblica Federale di Germania, da Konrad Adenauer a Friedrich Merz: l'ordine e le date. Walter Scheel, cancelliere ad interim nel 1974, non è conteggiato.`,
  one: 'cancelliere',
  many: 'cancellieri',
  full: 'cancelliere della Germania',
  aBlock: 'un cancellierato',
  itsBlock: 'il suo cancellierato',
  examples: { annee: ['1990', 'Kohl'], debut: ['Merkel', '2005'], succ: ['Brandt', 'Schmidt'] },
});
