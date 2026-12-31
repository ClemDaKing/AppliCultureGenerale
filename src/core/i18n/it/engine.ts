// Textes italiens du moteur.
import type { EngineTexts } from '../texts';

export const engine: EngineTexts = {
  cheers: ['Benissimo!', 'Esatto!', 'Perfetto!', 'Ottimo!', 'Giusto!'],
  wrong: 'Non è così…',
  streak: (n) => `${n} di fila!`,
  end: {
    perfect: 'Nessun errore! Sai tutto.',
    great: 'Molto bene, ti resta poco da ripassare.',
    good: 'Niente male! Rifai i tuoi errori per migliorare.',
    poor: 'Sbagliando si impara: rifai i tuoi errori.',
  },
  settings: {
    questions: (n) => `${n} domande`,
    allQuestions: 'tutte le domande',
    world: 'il mondo intero',
    allElements: 'tutti gli elementi',
    firstElements: (n) => `i primi ${n} elementi`,
    films: { all: 'tutti i film', fr: 'film francesi', etranger: 'film non francesi', primes: 'film premiati' },
  },
  styles: { qcm: '4 opzioni', type: 'risposta scritta' },
  allOf: (n) => `Tutte (${n})`,
  review: 'Da ripassare',
  unranked: {
    review: 'Una partita “Da ripassare” non conta né per il record né per la classifica.',
    replay: 'Rifare gli errori non conta per la classifica.',
    resumed: 'Partita ripresa: conta per il tuo record, ma non per la classifica.',
    settings: 'Partita non classificata: solo le impostazioni predefinite del tema contano per la classifica.',
    count: 'Partita non classificata: non esiste una classifica per questo numero di domande.',
  },
  pseudo: {
    short: (min) => `Il nickname deve avere almeno ${min} lettere o cifre.`,
    long: (max) => `Il nickname non può superare i ${max} caratteri.`,
    chars: 'Il nickname può contenere solo lettere, cifre, spazi, “-” e “_”.',
    forbidden: 'Questo nickname non è consentito. Scegline un altro.',
  },
  errors: {
    'offline': 'Nessuna connessione a internet. Riprova più tardi.',
    'wrong-credentials': 'E-mail o password errata.',
    'email-in-use': 'Esiste già un account con questa e-mail. Accedi.',
    'invalid-email': 'Questo indirizzo e-mail non è valido.',
    'weak-password': 'Password troppo debole: usa almeno 8 caratteri.',
    'too-many-requests': 'Troppi tentativi. Aspetta qualche minuto.',
    'popup-closed': 'La finestra di accesso è stata chiusa prima della fine.',
    'popup-blocked': 'Il browser ha bloccato la finestra di accesso. Consentila o usa la tua e-mail.',
    'requires-recent-login': 'Per sicurezza, accedi di nuovo prima di eliminare il tuo account.',
    'pseudo-taken': 'Questo nickname è già in uso.',
    'pseudo-locked': 'Il tuo nickname è definitivo dal tuo primo risultato in classifica.',
    'refused': 'Il server ha rifiutato questo risultato.',
    'unknown': 'Si è verificato un errore. Riprova.',
  },
};
