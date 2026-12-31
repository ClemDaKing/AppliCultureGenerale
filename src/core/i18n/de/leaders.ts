// Textes allemands des thèmes « dirigeants successifs », déduits des mots du rôle.
import { yearOf } from '../../chrono';
import type { LeaderTexts, Pair } from '../texts';

interface Words {
  readonly title: string;
  readonly tab: string;
  intro(n: number): string;
  /** « Präsident », identique au pluriel pour « Bundeskanzler ». */
  readonly one: string;
  readonly many: string;
  /** « Präsident der USA » */
  readonly full: string;
  readonly examples: { readonly annee: Pair; readonly debut: Pair; readonly succ: Pair };
}

function leaderTexts(w: Words): LeaderTexts {
  return {
    title: w.title,
    tab: w.tab,
    intro: w.intro,
    help: (from, to) => `Die Zeitleiste reicht von ${from} bis ${to ?? 'heute'}; jeder Block ist eine Amtszeit.`,
    namePlaceholder: 'Name der Person',
    yearPlaceholder: 'Jahr, z. B. 1981',
    questions: {
      place: 'Finde die Amtszeit auf der Zeitleiste',
      mute: `Stumme Zeitleiste: Wer war im markierten Zeitraum ${w.one}?`,
      annee: `Wer war in diesem Jahr ${w.full}?`,
      debut: 'In welchem Jahr begann die Amtszeit?',
      succ: 'Wer folgte im Amt?',
    },
    modes: {
      frise: { title: 'Auf der Zeitleiste einordnen', desc: 'Du bekommst einen Namen und wählst den Zeitraum.' },
      muette: { title: 'Stumme Zeitleiste', desc: `Ein Zeitraum der leeren Leiste leuchtet auf: Wer war ${w.one}?` },
      annee: { title: `Jahr → ${w.one}`, example: w.examples.annee },
      debut: { title: `${w.one} → Jahr`, example: w.examples.debut },
      succ: { title: 'Wer folgte im Amt?', example: w.examples.succ },
      melange: { title: 'Mischung', desc: 'Von allem etwas, zufällig, mit der Zeitleiste.' },
    },
    tag: (rang) => `${w.one} Nr. ${rang}`,
    mandats: (n) => (n === 1 ? '1 Amtsperiode' : `${n} Amtsperioden`),
    period: (debut, fin) => (fin === null ? `seit ${yearOf(debut)}` : `${yearOf(debut)} – ${yearOf(fin)}`),
    review: {
      title: `Die ${w.many} lernen`,
      placeholder: 'Name oder Jahr suchen…',
      cardDesc: (n) => `Die ${n} ${w.many} auf der Zeitleiste, zum Lernen vor dem Spielen.`,
      columns: { rang: 'Nr.', nom: w.one, periode: 'Zeitraum', mandats: 'Amtsperioden', dynastie: 'Dynastie' },
      hint: 'Wähle eine Zeile oder einen Zeitraum auf der Zeitleiste.',
    },
  };
}

export const presidentsUs = leaderTexts({
  title: 'Präsidenten der USA',
  tab: 'Präsidenten der USA',
  intro: (n) => `Die ${n} Präsidentschaften der USA, von George Washington bis Donald Trump: ihre Reihenfolge und ihre Daten. Grover Cleveland und Donald Trump wurden für zwei nicht aufeinanderfolgende Amtszeiten gewählt und kommen zweimal vor.`,
  one: 'Präsident',
  many: 'Präsidenten',
  full: 'Präsident der USA',
  examples: { annee: ['1962', 'Kennedy'], debut: ['Lincoln', '1861'], succ: ['Obama', 'Trump'] },
});

export const chanceliers = leaderTexts({
  title: 'Bundeskanzler der Bundesrepublik Deutschland',
  tab: 'Bundeskanzler',
  intro: (n) => `Die ${n} Regierungschefs der Bundesrepublik Deutschland, von Konrad Adenauer bis Friedrich Merz: ihre Reihenfolge und ihre Daten. Walter Scheel, der 1974 die Geschäfte des Bundeskanzlers führte, wird nicht mitgezählt.`,
  one: 'Bundeskanzler',
  many: 'Bundeskanzler',
  full: 'Bundeskanzler',
  examples: { annee: ['1990', 'Kohl'], debut: ['Merkel', '2005'], succ: ['Brandt', 'Schmidt'] },
});
