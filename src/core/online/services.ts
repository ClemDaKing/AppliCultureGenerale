// Contrats des services en ligne. Le moteur ne connaît que ces interfaces ;
// l'implémentation (Firebase) vit dans ui/online/ et peut être remplacée.
import { assertNever } from '../assertNever';
import type { Board } from './formats';
import type { LeaderEntry } from './leaderboard';

/** Joueur connecté. `pseudo` vaut `null` tant qu'il n'en a pas choisi. */
export interface Account {
  readonly uid: string;
  readonly email: string | null;
  readonly pseudo: string | null;
}

export type OnlineError =
  | 'offline'
  | 'wrong-credentials'
  | 'email-in-use'
  | 'invalid-email'
  | 'weak-password'
  | 'too-many-requests'
  | 'popup-closed'
  | 'popup-blocked'
  | 'requires-recent-login'
  | 'pseudo-taken'
  | 'pseudo-locked'
  | 'refused'
  | 'unknown';

/** Résultat d'un appel réseau : jamais d'exception à rattraper côté interface. */
export type Outcome<T = undefined> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: OnlineError };

export interface AuthService {
  /** Appelé tout de suite avec l'état courant, puis à chaque changement. Renvoie de quoi se désabonner. */
  onChange(listener: (account: Account | null) => void): () => void;
  signInWithGoogle(): Promise<Outcome>;
  signIn(email: string, password: string): Promise<Outcome>;
  signUp(email: string, password: string): Promise<Outcome>;
  resetPassword(email: string): Promise<Outcome>;
  signOut(): Promise<Outcome>;
  /** Le pseudo peut-il encore changer ? Non dès le premier résultat classé. */
  canChangePseudo(): Promise<Outcome<boolean>>;
  /** Réserve le pseudo (unique) et libère l'ancien, tant que le joueur n'a aucun résultat classé. */
  setPseudo(pseudo: string): Promise<Outcome>;
  /** Efface les résultats, le profil, le pseudo, puis le compte. */
  deleteAccount(): Promise<Outcome>;
}

/** Position d'un résultat dans son classement. */
export interface Placement {
  readonly entry: LeaderEntry;
  readonly rank: number;
}

export interface ScoreService {
  /** Note l'heure de départ d'une partie classée (heure du serveur). */
  start(board: Board): Promise<Outcome>;
  /** Envoie le résultat ; `improved` : il remplace le précédent. */
  submit(board: Board, score: number): Promise<Outcome<{ readonly improved: boolean; readonly placement: Placement }>>;
  /** Tête du classement, déjà triée (`size` lignes au plus, `TOP_SIZE` par défaut). */
  top(boardId: string, size?: number): Promise<Outcome<readonly LeaderEntry[]>>;
  /** Résultat du joueur connecté dans ce classement, s'il en a un. */
  mine(boardId: string): Promise<Outcome<Placement | null>>;
}

export function onlineErrorMessage(error: OnlineError): string {
  switch (error) {
    case 'offline':
      return 'Pas de connexion à Internet. Réessayez plus tard.';
    case 'wrong-credentials':
      return 'E-mail ou mot de passe incorrect.';
    case 'email-in-use':
      return 'Un compte existe déjà avec cet e-mail. Connectez-vous plutôt.';
    case 'invalid-email':
      return 'Cette adresse e-mail n’est pas valide.';
    case 'weak-password':
      return 'Mot de passe trop faible : 8 caractères au moins.';
    case 'too-many-requests':
      return 'Trop de tentatives. Patientez quelques minutes.';
    case 'popup-closed':
      return 'La fenêtre de connexion a été fermée avant la fin.';
    case 'popup-blocked':
      return 'Le navigateur a bloqué la fenêtre de connexion. Autorisez-la ou utilisez votre e-mail.';
    case 'requires-recent-login':
      return 'Par sécurité, reconnectez-vous avant de supprimer votre compte.';
    case 'pseudo-taken':
      return 'Ce pseudo est déjà pris.';
    case 'pseudo-locked':
      return 'Votre pseudo est définitif depuis votre premier résultat classé.';
    case 'refused':
      return 'Le serveur a refusé ce résultat.';
    case 'unknown':
      return 'Une erreur est survenue. Réessayez.';
    default:
      return assertNever(error);
  }
}
