// Textes français d'une partie, de sa fin, des fiches et de la révision.
import type { RichText } from '../rich';

export const game = {
  quiz: {
    errorsOnly: (title: string) => `${title} · erreurs`,
    question: 'Question',
    score: (n: number) => `${n} bonne${n > 1 ? 's' : ''}`,
    streak: (n: number) => `série de ${n}`,
    stop: 'Arrêter la partie',
    stopShort: 'Arrêter',
    next: 'Suivant →',
    seeScore: 'Voir mon score →',
    answer: 'Votre réponse',
    submit: 'Valider',
    /** Texte de remplacement des drapeaux à deviner : jamais le nom du pays. */
    flag: (n: number) => `Drapeau ${n}`,
    unknownFlag: 'Drapeau à identifier',
  },
  note: {
    spelling: (right: string): RichText => ['Attention à l\'orthographe : ', { strong: right }],
    wrote: (given: string) => `Vous avez écrit « ${given} ».`,
    chose: (name: string): RichText => ['Vous avez choisi ', { strong: name }, '.'],
    clicked: (name: string): RichText => ['Vous avez choisi ', { strong: name }, ' (en rouge). La bonne réponse clignote en vert.'],
  },
  end: {
    back: '← Accueil',
    home: 'Accueil',
    replay: 'Rejouer mes erreurs',
    again: 'Nouvelle partie',
    firstRecord: 'Premier record enregistré.',
    newRecord: 'Nouveau record !',
    oldRecord: (score: number, n: number) => `Le précédent : ${score} / ${n}.`,
    record: (score: number, n: number) => `Votre record : ${score} / ${n}.`,
    toReview: (n: number) => `À revoir (${n})`,
    yourAnswer: (given: string) => `votre réponse : ${given}`,
    showOthers: (n: number) => `Afficher les ${n} autres`,
  },
  fiche: {
    flag: (name: string) => `Drapeau : ${name}`,
    /** Un cours d'eau et là où il se jette ; `note` peut être vide. */
    flowsInto: (river: string, dest: string, note: string): RichText =>
      [{ strong: river }, ' se jette dans ', { strong: dest }, `${note ? ` (${note})` : ''}.`],
    /** Libellé devant une valeur : « capitale : ». `keepCase` : garder la majuscule. */
    field: (label: string, keepCase: boolean) => `${keepCase ? label : label.toLowerCase()} : `,
  },
  review: {
    back: '← Retour',
    search: 'Chercher',
    card: (i: number, n: number) => `Fiche ${i} / ${n}`,
    previous: '← Précédente',
    next: 'Suivante →',
    reveal: 'Afficher',
  },
  map: {
    zoomIn: 'Zoomer',
    zoomOut: 'Dézoomer',
    cell: (row: number, col: number) => `Case ${row}-${col}`,
    period: (n: number) => `Période ${n}`,
    /** Dates sous une longue frise. */
    dates: 'Aller à une date',
  },
};
