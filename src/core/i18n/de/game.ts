// Textes allemands d'une partie, de sa fin, des fiches et de la révision.
import type { UiTexts } from '../texts';

export const game: Pick<UiTexts, 'quiz' | 'note' | 'end' | 'fiche' | 'review' | 'map'> = {
  quiz: {
    errorsOnly: (title) => `${title} · Fehler`,
    question: 'Frage',
    score: (n) => `${n} richtig`,
    streak: (n) => `${n} in Folge`,
    stop: 'Runde beenden',
    stopShort: 'Beenden',
    next: 'Weiter →',
    seeScore: 'Mein Ergebnis →',
    answer: 'Deine Antwort',
    submit: 'Prüfen',
    flag: (n) => `Flagge ${n}`,
    unknownFlag: 'Gesuchte Flagge',
  },
  note: {
    spelling: (right) => ['Achte auf die Schreibweise: ', { strong: right }],
    wrote: (given) => `Du hast „${given}“ geschrieben.`,
    chose: (name) => ['Du hast ', { strong: name }, ' gewählt.'],
    clicked: (name) => ['Du hast ', { strong: name }, ' gewählt (rot). Die richtige Antwort blinkt grün.'],
  },
  end: {
    back: '← Start',
    home: 'Start',
    replay: 'Fehler wiederholen',
    again: 'Neue Runde',
    firstRecord: 'Erster Rekord gespeichert.',
    newRecord: 'Neuer Rekord!',
    oldRecord: (score, n) => `Bisher: ${score} / ${n}.`,
    record: (score, n) => `Dein Rekord: ${score} / ${n}.`,
    toReview: (n) => `Zu wiederholen (${n})`,
    yourAnswer: (given) => `deine Antwort: ${given}`,
    showOthers: (n) => `${n} weitere anzeigen`,
  },
  fiche: {
    flag: (name) => `Flagge: ${name}`,
    // Tous les cours d'eau et toutes les mers du thème sont masculins : « der », et « den » après « mündet in ».
    flowsInto: (river, dest, note) => ['Der ', { strong: river }, ' mündet in den ', { strong: dest }, `${note ? ` (${note})` : ''}.`],
    // Un nom allemand garde toujours sa majuscule.
    field: (label) => `${label}: `,
  },
  review: {
    back: '← Zurück',
    search: 'Suchen',
    card: (i, n) => `Karte ${i} / ${n}`,
    previous: '← Vorige',
    next: 'Nächste →',
    reveal: 'Aufdecken',
  },
  map: {
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    cell: (row, col) => `Feld ${row}-${col}`,
    period: (n) => `Zeitraum ${n}`,
    dates: 'Zu einem Datum springen',
  },
};
