// Textes français du moteur : verdicts, fin de partie, résumé des réglages, classements et erreurs en ligne.
import type { AnswerStyle, FilmFilter } from '../../types';

const styles: Readonly<Record<AnswerStyle, string>> = { qcm: '4 choix', type: 'réponse tapée' };
const films: Readonly<Record<FilmFilter, string>> = {
  all: 'tous les films',
  fr: 'films français',
  etranger: 'films étrangers',
  primes: 'films primés',
};

export const engine = {
  cheers: ['Bravo !', 'Exact !', 'Parfait !', 'Bien vu !', 'Oui !'],
  wrong: 'Raté…',
  streak: (n: number) => `${n} d'affilée !`,
  end: {
    perfect: 'Sans faute ! Vous connaissez tout.',
    great: 'Très bien, il en reste peu à revoir.',
    good: 'Pas mal ! Rejouez vos erreurs pour progresser.',
    poor: 'C\'est en répétant qu\'on retient : rejouez vos erreurs.',
  },
  settings: {
    questions: (n: number) => `${n} questions`,
    allQuestions: 'toutes les questions',
    world: 'monde entier',
    allElements: 'tous les éléments',
    firstElements: (n: number) => `les ${n} premiers éléments`,
    films,
  },
  /** Façon de répondre, dans un résumé ou un nom de classement. */
  styles,
  /** Classement de toutes les questions d'un jeu : « Toutes (96) ». */
  allOf: (n: number) => `Toutes (${n})`,
  /** Partie des questions vues, pas encore acquises. */
  review: 'À revoir',
  unranked: {
    review: 'Une partie « À revoir » ne compte ni pour le record, ni pour le classement.',
    replay: 'Rejouer ses erreurs ne compte pas pour le classement.',
    resumed: 'Partie reprise : elle compte pour votre record, pas pour le classement.',
    settings: 'Partie non classée : seuls les réglages par défaut du thème comptent pour le classement.',
    count: 'Partie non classée : ce nombre de questions n’a pas de classement.',
  },
  pseudo: {
    short: (min: number) => `Le pseudo doit compter au moins ${min} lettres ou chiffres.`,
    long: (max: number) => `Le pseudo ne peut pas dépasser ${max} caractères.`,
    chars: 'Le pseudo ne peut contenir que des lettres, des chiffres, des espaces, « - » et « _ ».',
    forbidden: 'Ce pseudo n’est pas accepté. Choisissez-en un autre.',
  },
  errors: {
    'offline': 'Pas de connexion à Internet. Réessayez plus tard.',
    'wrong-credentials': 'E-mail ou mot de passe incorrect.',
    'email-in-use': 'Un compte existe déjà avec cet e-mail. Connectez-vous plutôt.',
    'invalid-email': 'Cette adresse e-mail n’est pas valide.',
    'weak-password': 'Mot de passe trop faible : 8 caractères au moins.',
    'too-many-requests': 'Trop de tentatives. Patientez quelques minutes.',
    'popup-closed': 'La fenêtre de connexion a été fermée avant la fin.',
    'popup-blocked': 'Le navigateur a bloqué la fenêtre de connexion. Autorisez-la ou utilisez votre e-mail.',
    'requires-recent-login': 'Par sécurité, reconnectez-vous avant de supprimer votre compte.',
    'pseudo-taken': 'Ce pseudo est déjà pris.',
    'pseudo-locked': 'Votre pseudo est définitif depuis votre premier résultat classé.',
    'refused': 'Le serveur a refusé ce résultat.',
    'unknown': 'Une erreur est survenue. Réessayez.',
  },
};
