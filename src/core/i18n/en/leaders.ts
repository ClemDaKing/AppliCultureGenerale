// Textes anglais des thèmes « dirigeants successifs », déduits des mots du rôle.
import { yearOf } from '../../chrono';
import { capitalize } from '../../normalize';
import type { LeaderTexts, Pair } from '../texts';

interface Words {
  readonly title: string;
  readonly tab: string;
  intro(n: number): string;
  /** « president », et son pluriel. */
  readonly one: string;
  readonly many: string;
  /** « President of the United States » */
  readonly full: string;
  /** « presidency » */
  readonly block: string;
  readonly examples: { readonly annee: Pair; readonly debut: Pair; readonly succ: Pair };
}

function leaderTexts(w: Words): LeaderTexts {
  return {
    title: w.title,
    tab: w.tab,
    intro: w.intro,
    help: (from, to) => `The timeline runs from ${from} to ${to ?? 'today'}; each block is a ${w.block}.`,
    namePlaceholder: `Name of the ${w.one}`,
    yearPlaceholder: 'Year, e.g. 1981',
    questions: {
      place: `Find this ${w.block} on the timeline`,
      mute: `Blank timeline: who was ${w.one} during the highlighted period?`,
      annee: `Who was ${w.full} that year?`,
      debut: `In which year did this ${w.block} begin?`,
      succ: 'Who came next?',
    },
    modes: {
      frise: { title: 'Place on the timeline', desc: `You are given a ${w.one}, you choose the right period.` },
      muette: { title: 'Blank timeline', desc: `A period lights up on the empty timeline: who was ${w.one}?` },
      annee: { title: `Year → ${w.one}`, example: w.examples.annee },
      debut: { title: `${capitalize(w.one)} → year`, example: w.examples.debut },
      succ: { title: 'Who came next?', example: w.examples.succ },
      melange: { title: 'Mix', desc: 'A bit of everything at random, timeline included.' },
    },
    tag: (rang) => `${capitalize(w.one)} no. ${rang}`,
    mandats: (n) => (n === 1 ? '1 term' : `${n} terms`),
    period: (debut, fin) => (fin === null ? `since ${yearOf(debut)}` : `${yearOf(debut)} – ${yearOf(fin)}`),
    review: {
      title: `Study the ${w.many}`,
      placeholder: 'Search for a name, a year…',
      cardDesc: (n) => `The ${n} ${w.many} on the timeline, to learn before you play.`,
      columns: { rang: 'No.', nom: capitalize(w.one), periode: 'Period', mandats: 'Terms', dynastie: 'Dynasty' },
      hint: 'Choose a row or a period on the timeline.',
    },
  };
}

export const presidentsUs = leaderTexts({
  title: 'Presidents of the United States',
  tab: 'US presidents',
  intro: (n) => `The ${n} presidencies of the United States, from George Washington to Donald Trump: their order and dates. Grover Cleveland and Donald Trump, elected for two non-consecutive terms, appear twice.`,
  one: 'president',
  many: 'presidents',
  full: 'President of the United States',
  block: 'presidency',
  examples: { annee: ['1962', 'Kennedy'], debut: ['Lincoln', '1861'], succ: ['Obama', 'Trump'] },
});

export const chanceliers = leaderTexts({
  title: 'Chancellors of Germany',
  tab: 'German chancellors',
  intro: (n) => `The ${n} chancellors of the Federal Republic of Germany, from Konrad Adenauer to Friedrich Merz: their order and dates. Walter Scheel, acting chancellor in 1974, is not counted.`,
  one: 'chancellor',
  many: 'chancellors',
  full: 'Chancellor of Germany',
  block: 'chancellorship',
  examples: { annee: ['1990', 'Kohl'], debut: ['Merkel', '2005'], succ: ['Brandt', 'Schmidt'] },
});
