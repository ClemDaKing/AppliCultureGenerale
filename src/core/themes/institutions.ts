// Thème « Institutions françaises » (typologie attribute-quiz) : questions rédigées une à une,
// avec trois mauvaises réponses choisies à la main et une explication. Un jeu par domaine.
import data from '../../data/themes/institutions.json';
import { canon } from '../normalize';
import type { AttributeField, AttributeQuizTheme, Mode, QaItem, QuestionKind } from '../types';

/** Domaines dans l'ordre des jeux : identifiant (records `dep:best:inst<id>`), titre, présentation. */
export const DOMAINES: readonly { readonly id: string; readonly title: string; readonly desc: string }[] = [
  { id: 'constitution', title: 'Constitution', desc: 'La Constitution de 1958, ses grands articles et sa révision.' },
  { id: 'executif', title: 'Président et gouvernement', desc: 'Le chef de l’État, le Premier ministre et les ministres.' },
  { id: 'parlement', title: 'Parlement', desc: 'L’Assemblée nationale, le Sénat et la fabrique de la loi.' },
  { id: 'justice', title: 'Conseil constitutionnel et justice', desc: 'Le juge de la Constitution, les juridictions et les autorités indépendantes.' },
  { id: 'territoires', title: 'Élections et territoires', desc: 'Le droit de vote, les élections et les collectivités locales.' },
  { id: 'histoire', title: 'Histoire des Républiques', desc: 'De 1792 à 1958, les Républiques et leurs grandes dates.' },
];

export const QUESTIONS: readonly QaItem[] = data.map((q): QaItem => ({ kind: 'qa', ...q }));

const FIELDS: readonly AttributeField<QaItem>[] = [
  { label: 'Réponse', value: (q) => q.reponse },
  { label: 'Pour retenir', value: (q) => q.explication },
];

function kind(domaine: string, label: string): QuestionKind<QaItem> {
  return {
    label, map: 'none', help: '',
    subject: (q) => ({ kind: 'text', text: q.question }),
    eligible: (q) => q.domaine === domaine,
    answer: {
      kind: 'text', exact: false, placeholder: 'Votre réponse',
      exactFor: (q) => q.exact === true,
      right: (q) => q.reponse,
      alt: (q) => q.alt,
      pool: (q) => q.faux,
    },
  };
}

const kinds: Readonly<Record<string, QuestionKind<QaItem>>> = Object.fromEntries(DOMAINES.map((d) => [d.id, kind(d.id, d.title)]));

const modes: readonly Mode[] = [
  ...DOMAINES.map((d): Mode => ({ id: `inst${d.id}`, title: d.title, kinds: [d.id], desc: d.desc })),
  { id: 'instmelange', title: 'Mélange', kinds: DOMAINES.map((d) => d.id), desc: 'Toutes les questions, au hasard.' },
];

export const institutions: AttributeQuizTheme<QaItem> = {
  typology: 'attribute-quiz',
  id: 'institutions',
  title: 'Institutions françaises',
  tab: 'Institutions',
  category: 'institutions',
  intro: `${QUESTIONS.length} questions sur la Constitution de 1958 et les institutions de la République : chiffres, règles et grandes dates, chacune avec une explication pour retenir.`,
  items: QUESTIONS,
  kinds,
  settings: ['count'],
  heading: (q) => q.question,
  fields: FIELDS,
  modes,
  pool: () => QUESTIONS,
  // La question est déjà à l'écran : la fiche ne donne que la réponse et l'explication.
  fiche: (q) => ({ kind: 'qa', reponse: q.reponse, explication: q.explication }),
  pickedName: (q) => q.reponse,
  review: {
    title: 'Réviser les institutions',
    placeholder: 'Chercher une question…',
    cardDesc: `Les ${QUESTIONS.length} questions, en fiches à retourner, avec leur explication.`,
    // Les réponses restent cachées : le tableau ne montre que la question, la fiche se retourne à gauche.
    columns: ['Question'],
    hint: 'Cliquez sur une question, puis révélez la réponse et l’explication sur la fiche.',
    hideFiche: true,
    cells: (q) => [{ text: q.question, style: 'plain' }],
    searchKey: (q) => [q.question, q.reponse].map(canon).join(' '),
  },
};
