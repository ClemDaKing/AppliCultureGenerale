// Textes allemands du moteur.
import type { EngineTexts } from '../texts';

export const engine: EngineTexts = {
  cheers: ['Sehr gut!', 'Genau!', 'Perfekt!', 'Gut erkannt!', 'Richtig!'],
  wrong: 'Leider nicht…',
  streak: (n) => `${n} in Folge!`,
  end: {
    perfect: 'Fehlerfrei! Du weißt alles.',
    great: 'Sehr gut, es bleibt nur wenig zu wiederholen.',
    good: 'Nicht schlecht! Wiederhole deine Fehler, um besser zu werden.',
    poor: 'Übung macht den Meister: Wiederhole deine Fehler.',
  },
  settings: {
    questions: (n) => `${n} Fragen`,
    allQuestions: 'alle Fragen',
    world: 'ganze Welt',
    allElements: 'alle Elemente',
    firstElements: (n) => `die ersten ${n} Elemente`,
    films: { all: 'alle Filme', fr: 'französische Filme', etranger: 'nicht französische Filme', primes: 'preisgekrönte Filme' },
  },
  styles: { qcm: '4 Antworten', type: 'Antwort eintippen' },
  allOf: (n) => `Alle (${n})`,
  review: 'Zu wiederholen',
  unranked: {
    review: 'Eine Runde „Zu wiederholen“ zählt weder für den Rekord noch für die Rangliste.',
    replay: 'Das Wiederholen der Fehler zählt nicht für die Rangliste.',
    resumed: 'Fortgesetzte Runde: Sie zählt für deinen Rekord, aber nicht für die Rangliste.',
    settings: 'Runde ohne Wertung: Nur die Standardeinstellungen des Themas zählen für die Rangliste.',
    count: 'Runde ohne Wertung: Für diese Anzahl an Fragen gibt es keine Rangliste.',
  },
  pseudo: {
    short: (min) => `Der Spitzname braucht mindestens ${min} Buchstaben oder Ziffern.`,
    long: (max) => `Der Spitzname darf höchstens ${max} Zeichen lang sein.`,
    chars: 'Der Spitzname darf nur Buchstaben, Ziffern, Leerzeichen, „-“ und „_“ enthalten.',
    forbidden: 'Dieser Spitzname ist nicht erlaubt. Wähle einen anderen.',
  },
  errors: {
    'offline': 'Keine Internetverbindung. Versuche es später noch einmal.',
    'wrong-credentials': 'E-Mail-Adresse oder Passwort falsch.',
    'email-in-use': 'Mit dieser E-Mail-Adresse gibt es schon ein Konto. Melde dich an.',
    'invalid-email': 'Diese E-Mail-Adresse ist ungültig.',
    'weak-password': 'Das Passwort ist zu schwach: Nimm mindestens 8 Zeichen.',
    'too-many-requests': 'Zu viele Versuche. Warte ein paar Minuten.',
    'popup-closed': 'Das Anmeldefenster wurde vor dem Ende geschlossen.',
    'popup-blocked': 'Der Browser hat das Anmeldefenster blockiert. Erlaube es oder nutze deine E-Mail-Adresse.',
    'requires-recent-login': 'Melde dich zur Sicherheit noch einmal an, bevor du dein Konto löschst.',
    'pseudo-taken': 'Dieser Spitzname ist schon vergeben.',
    'pseudo-locked': 'Dein Spitzname ist seit deinem ersten gewerteten Ergebnis endgültig.',
    'refused': 'Der Server hat dieses Ergebnis abgelehnt.',
    'unknown': 'Es ist ein Fehler aufgetreten. Versuche es noch einmal.',
  },
};
