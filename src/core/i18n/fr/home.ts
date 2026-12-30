// Textes français de l'accueil, de la page d'un thème et des réglages.
import type { AnswerStyle, FilmFilter } from '../../types';

const styles: Readonly<Record<AnswerStyle, string>> = { qcm: '4 choix', type: 'Taper la réponse' };
const filmFilters: Readonly<Record<FilmFilter, string>> = { all: 'Tous', fr: 'Français', etranger: 'Étrangers', primes: 'Primés' };

export const home = {
  /** Titre de l'onglet du navigateur. Le nom de l'appli ne se traduit pas. */
  siteTitle: 'Table d’écolier',
  siteDescription: 'Quiz de culture générale : géographie, histoire, sciences, cinéma et chanson.',
  language: 'Langue',
  hub: {
    title: 'Table d’écolier',
    intro: 'Choisissez un thème, puis un jeu.',
    games: (n: number) => `${n} jeu${n > 1 ? 'x' : ''}`,
    lastOpened: (games: string) => `Dernier ouvert · ${games}`,
  },
  theme: {
    back: '← Thèmes',
    settings: 'Réglages',
    edit: 'Modifier',
    close: 'Fermer',
    best: (score: number, n: number) => `Record : ${score} / ${n}`,
    notPlayed: 'Pas encore joué',
    board: 'Classement',
    review: 'Réviser',
    noScore: 'Sans score',
    /** Partie interrompue. */
    resume: 'Reprendre la partie',
    resumeAt: (title: string, current: number, total: number) => `${title} · question ${current} / ${total}`,
    resumeScore: 'Voir mon score',
  },
  /** Questions acquises. */
  mastery: {
    known: (known: number, total: number) => `${known} / ${total} questions acquises`,
    rule: 'Une question est acquise après deux bonnes réponses, deux jours différents.',
    later: (n: number) => `${n} réussie${n > 1 ? 's' : ''} aujourd’hui, à confirmer un autre jour.`,
    review: (n: number) => `À revoir : ${n} question${n > 1 ? 's' : ''}`,
    done: 'Thème terminé : toutes les questions sont acquises.',
    percent: (n: number) => `${n}\u00a0% acquis`,
    finished: 'Terminé',
  },
  settings: {
    count: 'Nombre de questions',
    all: 'Tous',
    allOf: (n: number) => `Tous (${n})`,
    style: 'Façon de répondre',
    styles,
    continent: 'Continent',
    world: 'Monde',
    elements: 'Éléments',
    first: (n: number) => `Les ${n} premiers`,
    films: 'Films',
    filmFilters,
  },
};
