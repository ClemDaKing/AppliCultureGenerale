// Textes anglais d'une partie, de sa fin, des fiches et de la révision.
import type { UiTexts } from '../texts';

export const game: Pick<UiTexts, 'quiz' | 'note' | 'end' | 'fiche' | 'review' | 'map'> = {
  quiz: {
    errorsOnly: (title) => `${title} · mistakes`,
    question: 'Question',
    score: (n) => `${n} correct`,
    streak: (n) => `${n} in a row`,
    stop: 'Quit the game',
    stopShort: 'Quit',
    next: 'Next →',
    seeScore: 'See my score →',
    answer: 'Your answer',
    submit: 'Submit',
    flag: (n) => `Flag ${n}`,
    unknownFlag: 'Flag to identify',
  },
  note: {
    spelling: (right) => ['Mind the spelling: ', { strong: right }],
    wrote: (given) => `You wrote “${given}”.`,
    chose: (name) => ['You chose ', { strong: name }, '.'],
    clicked: (name) => ['You chose ', { strong: name }, ' (in red). The right answer is flashing in green.'],
  },
  end: {
    back: '← Home',
    home: 'Home',
    replay: 'Replay my mistakes',
    again: 'New game',
    firstRecord: 'First best score saved.',
    newRecord: 'New best score!',
    oldRecord: (score, n) => `The previous one: ${score} / ${n}.`,
    record: (score, n) => `Your best score: ${score} / ${n}.`,
    toReview: (n) => `To review (${n})`,
    yourAnswer: (given) => `your answer: ${given}`,
    showOthers: (n) => `Show ${n} more`,
  },
  fiche: {
    flag: (name) => `Flag: ${name}`,
    flowsInto: (river, dest, note) => [{ strong: river }, ' flows into ', { strong: dest }, `${note ? ` (${note})` : ''}.`],
    field: (label, keepCase) => `${keepCase ? label : label.toLowerCase()}: `,
  },
  review: {
    back: '← Back',
    search: 'Search',
    card: (i, n) => `Card ${i} / ${n}`,
    previous: '← Previous',
    next: 'Next →',
    reveal: 'Show',
  },
  map: {
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    cell: (row, col) => `Cell ${row}-${col}`,
    period: (n) => `Period ${n}`,
    dates: 'Go to a date',
  },
};
