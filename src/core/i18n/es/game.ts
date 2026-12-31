// Textes espagnols d'une partie, de sa fin, des fiches et de la révision.
import type { UiTexts } from '../texts';

export const game: Pick<UiTexts, 'quiz' | 'note' | 'end' | 'fiche' | 'review' | 'map'> = {
  quiz: {
    errorsOnly: (title) => `${title} · fallos`,
    question: 'Pregunta',
    score: (n) => (n === 1 ? '1 acierto' : `${n} aciertos`),
    streak: (n) => `${n} seguidos`,
    stop: 'Salir de la partida',
    stopShort: 'Salir',
    next: 'Siguiente →',
    seeScore: 'Ver mi puntuación →',
    answer: 'Tu respuesta',
    submit: 'Comprobar',
    flag: (n) => `Bandera ${n}`,
    unknownFlag: 'Bandera por identificar',
  },
  note: {
    spelling: (right) => ['Cuidado con la ortografía: ', { strong: right }],
    wrote: (given) => `Has escrito “${given}”.`,
    chose: (name) => ['Has elegido ', { strong: name }, '.'],
    clicked: (name) => ['Has elegido ', { strong: name }, ' (en rojo). La respuesta correcta parpadea en verde.'],
  },
  end: {
    back: '← Inicio',
    home: 'Inicio',
    replay: 'Repetir mis fallos',
    again: 'Nueva partida',
    firstRecord: 'Primer récord guardado.',
    newRecord: '¡Nuevo récord!',
    oldRecord: (score, n) => `El anterior: ${score} / ${n}.`,
    record: (score, n) => `Tu récord: ${score} / ${n}.`,
    toReview: (n) => `Para repasar (${n})`,
    yourAnswer: (given) => `tu respuesta: ${given}`,
    showOthers: (n) => `Mostrar ${n} más`,
  },
  fiche: {
    flag: (name) => `Bandera: ${name}`,
    flowsInto: (river, dest, note) => [{ strong: river }, ' desemboca en ', { strong: dest }, `${note ? ` (${note})` : ''}.`],
    field: (label, keepCase) => `${keepCase ? label : label.toLowerCase()}: `,
  },
  review: {
    back: '← Volver',
    search: 'Buscar',
    card: (i, n) => `Ficha ${i} / ${n}`,
    previous: '← Anterior',
    next: 'Siguiente →',
    reveal: 'Mostrar',
  },
  map: {
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    cell: (row, col) => `Casilla ${row}-${col}`,
    period: (n) => `Período ${n}`,
    dates: 'Ir a una fecha',
  },
};
