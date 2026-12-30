// Textes anglais du moteur.
import type { EngineTexts } from '../texts';

export const engine: EngineTexts = {
  cheers: ['Well done!', 'Correct!', 'Perfect!', 'Nice one!', 'Yes!'],
  wrong: 'Not quite…',
  streak: (n) => `${n} in a row!`,
  end: {
    perfect: 'Flawless! You know it all.',
    great: 'Very good, only a few left to learn.',
    good: 'Not bad! Replay your mistakes to improve.',
    poor: 'Practice makes perfect: replay your mistakes.',
  },
  settings: {
    questions: (n) => `${n} questions`,
    allQuestions: 'all questions',
    world: 'whole world',
    allElements: 'all elements',
    firstElements: (n) => `first ${n} elements`,
    films: { all: 'all films', fr: 'French films', etranger: 'non-French films', primes: 'award-winning films' },
  },
  styles: { qcm: '4 choices', type: 'typed answer' },
  allOf: (n) => `All (${n})`,
  review: 'To review',
  unranked: {
    review: 'A “To review” game does not count for your best score or the leaderboard.',
    replay: 'Replaying your mistakes does not count towards the leaderboard.',
    resumed: 'Resumed game: it counts for your best score, not towards the leaderboard.',
    settings: 'Unranked game: only the topic’s default settings count towards the leaderboard.',
    count: 'Unranked game: there is no leaderboard for this number of questions.',
  },
  pseudo: {
    short: (min) => `Your username needs at least ${min} letters or digits.`,
    long: (max) => `Your username cannot be longer than ${max} characters.`,
    chars: 'Your username can only contain letters, digits, spaces, “-” and “_”.',
    forbidden: 'This username is not allowed. Please choose another one.',
  },
  errors: {
    'offline': 'No internet connection. Please try again later.',
    'wrong-credentials': 'Incorrect email or password.',
    'email-in-use': 'An account already exists with this email. Sign in instead.',
    'invalid-email': 'This email address is not valid.',
    'weak-password': 'Password too weak: use at least 8 characters.',
    'too-many-requests': 'Too many attempts. Please wait a few minutes.',
    'popup-closed': 'The sign-in pop-up was closed before you finished.',
    'popup-blocked': 'Your browser blocked the sign-in pop-up. Allow it, or use your email.',
    'requires-recent-login': 'For your security, sign in again before deleting your account.',
    'pseudo-taken': 'This username is already taken.',
    'pseudo-locked': 'Your username became permanent with your first ranked result.',
    'refused': 'The server rejected this result.',
    'unknown': 'Something went wrong. Please try again.',
  },
};
