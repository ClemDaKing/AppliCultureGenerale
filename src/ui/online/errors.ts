// Traduction des erreurs Firebase en erreurs du contrat (`OnlineError`).
import type { OnlineError, Outcome } from '../../core/online/services';

const CODES: Readonly<Record<string, OnlineError>> = {
  'auth/network-request-failed': 'offline',
  'auth/invalid-credential': 'wrong-credentials',
  'auth/invalid-login-credentials': 'wrong-credentials',
  'auth/wrong-password': 'wrong-credentials',
  'auth/user-not-found': 'wrong-credentials',
  'auth/email-already-in-use': 'email-in-use',
  'auth/invalid-email': 'invalid-email',
  'auth/missing-email': 'invalid-email',
  'auth/weak-password': 'weak-password',
  'auth/password-does-not-meet-requirements': 'weak-password',
  'auth/too-many-requests': 'too-many-requests',
  'auth/popup-closed-by-user': 'popup-closed',
  'auth/cancelled-popup-request': 'popup-closed',
  'auth/user-cancelled': 'popup-closed',
  'auth/popup-blocked': 'popup-blocked',
  'auth/requires-recent-login': 'requires-recent-login',
  'permission-denied': 'refused',
  unavailable: 'offline',
  'deadline-exceeded': 'offline',
};

/** Erreur levée par nos propres contrôles, déjà au format du contrat. */
export class OnlineFailure extends Error {
  constructor(readonly error: OnlineError) {
    super(error);
  }
}

export function toOnlineError(e: unknown): OnlineError {
  if (e instanceof OnlineFailure) return e.error;
  const code = typeof e === 'object' && e !== null && 'code' in e ? String(e.code) : '';
  const known = CODES[code];
  if (known) return known;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';
  console.warn('Erreur en ligne non reconnue', e);
  return 'unknown';
}

/** Exécute un appel et range toute exception dans un `Outcome`. */
export async function attempt<T>(run: () => Promise<T>): Promise<Outcome<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (e) {
    return { ok: false, error: toOnlineError(e) };
  }
}

/** Variante sans valeur de retour. */
export async function attemptVoid(run: () => Promise<unknown>): Promise<Outcome> {
  const r = await attempt(run);
  return r.ok ? { ok: true, value: undefined } : r;
}
