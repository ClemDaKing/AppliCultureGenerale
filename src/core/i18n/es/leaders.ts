// Textes espagnols des thèmes « dirigeants successifs », déduits des mots du rôle.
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
  /** « presidente de Estados Unidos » */
  readonly full: string;
  /** « presidencia », « cancillería » : féminin. */
  readonly block: string;
  readonly examples: { readonly annee: Pair; readonly debut: Pair; readonly succ: Pair };
}

function leaderTexts(w: Words): LeaderTexts {
  return {
    title: w.title,
    tab: w.tab,
    intro: w.intro,
    help: (from, to) => `La línea del tiempo va de ${from} a ${to ?? 'hoy'}; cada bloque es una ${w.block}.`,
    namePlaceholder: `Nombre del ${w.one}`,
    yearPlaceholder: 'Año, p. ej., 1981',
    questions: {
      place: `Encuentra su ${w.block} en la línea del tiempo`,
      mute: `Línea muda: ¿quién era ${w.one} en el período resaltado?`,
      annee: `¿Quién era ${w.full} ese año?`,
      debut: `¿En qué año empezó su ${w.block}?`,
      succ: '¿Quién fue su sucesor?',
    },
    modes: {
      frise: { title: 'Situar en la línea del tiempo', desc: `Te damos un ${w.one} y eliges su período.` },
      muette: { title: 'Línea muda', desc: `Se ilumina un período en la línea vacía: ¿quién era ${w.one}?` },
      annee: { title: `Año → ${w.one}`, example: w.examples.annee },
      debut: { title: `${capitalize(w.one)} → año`, example: w.examples.debut },
      succ: { title: '¿Quién fue su sucesor?', example: w.examples.succ },
      melange: { title: 'Mezcla', desc: 'Un poco de todo, al azar, línea del tiempo incluida.' },
    },
    tag: (rang) => `${capitalize(w.one)} n.º ${rang}`,
    mandats: (n) => (n === 1 ? '1 mandato' : `${n} mandatos`),
    period: (debut, fin) => (fin === null ? `desde ${yearOf(debut)}` : `${yearOf(debut)} – ${yearOf(fin)}`),
    review: {
      title: `Repasar los ${w.many}`,
      placeholder: 'Buscar un nombre, un año…',
      cardDesc: (n) => `Los ${n} ${w.many} en la línea del tiempo, para aprender antes de jugar.`,
      columns: { rang: 'N.º', nom: capitalize(w.one), periode: 'Período', mandats: 'Mandatos', dynastie: 'Dinastía' },
      hint: 'Elige una fila o un período de la línea del tiempo.',
    },
  };
}

export const presidentsUs = leaderTexts({
  title: 'Presidentes de Estados Unidos',
  tab: 'Presidentes de Estados Unidos',
  intro: (n) => `Las ${n} presidencias de Estados Unidos, de George Washington a Donald Trump: su orden y sus fechas. Grover Cleveland y Donald Trump, elegidos para dos mandatos no consecutivos, aparecen dos veces.`,
  one: 'presidente',
  many: 'presidentes',
  full: 'presidente de Estados Unidos',
  block: 'presidencia',
  examples: { annee: ['1962', 'Kennedy'], debut: ['Lincoln', '1861'], succ: ['Obama', 'Trump'] },
});

export const chanceliers = leaderTexts({
  title: 'Cancilleres de Alemania',
  tab: 'Cancilleres alemanes',
  intro: (n) => `Los ${n} cancilleres de la República Federal de Alemania, de Konrad Adenauer a Friedrich Merz: su orden y sus fechas. No se cuenta a Walter Scheel, canciller en funciones en 1974.`,
  one: 'canciller',
  many: 'cancilleres',
  full: 'canciller de Alemania',
  block: 'cancillería',
  examples: { annee: ['1990', 'Kohl'], debut: ['Merkel', '2005'], succ: ['Brandt', 'Schmidt'] },
});
