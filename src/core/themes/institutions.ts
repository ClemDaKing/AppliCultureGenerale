// Thème « Institutions françaises » (typologie attribute-quiz) : questions rédigées une à une,
// avec trois mauvaises réponses choisies à la main et une explication. Un seul jeu, toutes questions mêlées ;
// le domaine de chaque question s'affiche au-dessus d'elle.
import data from '../../data/themes/institutions.json';
import { canon } from '../normalize';
import type { AttributeField, AttributeQuizTheme, Mode, QaItem, QuestionKind } from '../types';

/** Domaines des questions : identifiant (données) et libellé affiché au-dessus de la question. */
export const DOMAINES: readonly { readonly id: string; readonly title: string }[] = [
  { id: 'constitution', title: 'Constitution' },
  { id: 'executif', title: 'Président et gouvernement' },
  { id: 'parlement', title: 'Parlement' },
  { id: 'justice', title: 'Conseil constitutionnel et justice' },
  { id: 'territoires', title: 'Élections et territoires' },
  { id: 'histoire', title: 'Histoire des Républiques' },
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
  // Identifiant historique conservé : records `dep:best:instmelange` et classements en ligne.
  {
    id: 'instmelange', title: 'Toutes les questions', kinds: DOMAINES.map((d) => d.id),
    desc: 'Constitution, président et gouvernement, Parlement, justice, élections, collectivités et histoire des Républiques, au hasard.',
  },
];

export const institutions: AttributeQuizTheme<QaItem> = {
  typology: 'attribute-quiz',
  locale: 'fr',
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
