// Textes italiens d'une partie, de sa fin, des fiches et de la révision.
import type { UiTexts } from '../texts';

/** « il Mississippi » → « nel » et « Mississippi » ; « l'oceano Atlantico » → « nell' » et « oceano Atlantico ». */
function into(dest: string): readonly [string, string] {
  if (dest.startsWith("l'")) return ["nell'", dest.slice(2)];
  if (dest.startsWith('lo ')) return ['nello ', dest.slice(3)];
  return ['nel ', dest.replace(/^il /, '')];
}

export const game: Pick<UiTexts, 'quiz' | 'note' | 'end' | 'fiche' | 'review' | 'map'> = {
  quiz: {
    errorsOnly: (title) => `${title} · errori`,
    question: 'Domanda',
    score: (n) => (n === 1 ? '1 giusta' : `${n} giuste`),
    streak: (n) => `${n} di fila`,
    stop: 'Esci dalla partita',
    stopShort: 'Esci',
    next: 'Avanti →',
    seeScore: 'Vedi il risultato →',
    answer: 'La tua risposta',
    submit: 'Verifica',
    flag: (n) => `Bandiera ${n}`,
    unknownFlag: 'Bandiera da identificare',
  },
  note: {
    spelling: (right) => ["Attenzione all'ortografia: ", { strong: right }],
    wrote: (given) => `Hai scritto “${given}”.`,
    chose: (name) => ['Hai scelto ', { strong: name }, '.'],
    clicked: (name) => ['Hai scelto ', { strong: name }, ' (in rosso). La risposta giusta lampeggia in verde.'],
  },
  end: {
    back: '← Home',
    home: 'Home',
    replay: 'Rifai i tuoi errori',
    again: 'Nuova partita',
    firstRecord: 'Primo record salvato.',
    newRecord: 'Nuovo record!',
    oldRecord: (score, n) => `Il precedente: ${score} / ${n}.`,
    record: (score, n) => `Il tuo record: ${score} / ${n}.`,
    toReview: (n) => `Da ripassare (${n})`,
    yourAnswer: (given) => `la tua risposta: ${given}`,
    showOthers: (n) => (n === 1 ? "Mostra un'altra" : `Mostra altre ${n}`),
  },
  fiche: {
    flag: (name) => `Bandiera: ${name}`,
    flowsInto: (river, dest, note) => {
      const [preposition, name] = into(dest);
      return [{ strong: river }, ` sfocia ${preposition}`, { strong: name }, `${note ? ` (${note})` : ''}.`];
    },
    field: (label, keepCase) => `${keepCase ? label : label.toLowerCase()}: `,
  },
  review: {
    back: '← Indietro',
    search: 'Cerca',
    card: (i, n) => `Scheda ${i} / ${n}`,
    previous: '← Precedente',
    next: 'Successiva →',
    reveal: 'Mostra',
  },
  map: {
    zoomIn: 'Ingrandisci',
    zoomOut: 'Riduci',
    cell: (row, col) => `Casella ${row}-${col}`,
    period: (n) => `Periodo ${n}`,
    dates: 'Vai a una data',
  },
};
