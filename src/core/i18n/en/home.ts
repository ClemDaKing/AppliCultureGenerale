// Textes anglais de l'accueil, de la page d'un thème et des réglages.
import type { UiTexts } from '../texts';

export const home: Pick<UiTexts, 'siteTitle' | 'siteDescription' | 'language' | 'hub' | 'theme' | 'settings'> = {
  siteTitle: 'Table d’écolier: general knowledge quizzes',
  siteDescription: 'General knowledge quizzes: geography, history, science and film.',
  language: 'Language',
  hub: {
    title: 'Table d’écolier',
    intro: 'General knowledge quizzes. Choose a topic, then a game.',
    games: (n) => `${n} ${n === 1 ? 'game' : 'games'}`,
    lastOpened: (games) => `Last opened · ${games}`,
  },
  theme: {
    back: '← Topics',
    settings: 'Settings',
    edit: 'Change',
    close: 'Close',
    best: (score, n) => `Best: ${score} / ${n}`,
    notPlayed: 'Not played yet',
    board: 'Leaderboard',
    review: 'Study',
    noScore: 'No score',
    resume: 'Resume game',
    resumeAt: (title, current, total) => `${title} · ${current} of ${total}`,
    resumeScore: 'See my score',
  },
  settings: {
    count: 'Number of questions',
    all: 'All',
    allOf: (n) => `All (${n})`,
    style: 'How to answer',
    styles: { qcm: '4 choices', type: 'Type the answer' },
    continent: 'Continent',
    world: 'World',
    elements: 'Elements',
    first: (n) => `First ${n}`,
    films: 'Films',
    filmFilters: { all: 'All', fr: 'French', etranger: 'Non-French', primes: 'Award winners' },
  },
};
