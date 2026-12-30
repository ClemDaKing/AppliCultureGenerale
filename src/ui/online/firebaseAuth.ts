// Comptes avec Firebase Authentication et profils (pseudo) dans Firestore.
import type { User } from 'firebase/auth';
import { checkPseudo } from '../../core/online/pseudo';
import type { Account, AuthService, Outcome } from '../../core/online/services';
import { attempt, attemptVoid, OnlineFailure } from './errors';
import { loadFirebase, type FirebaseKit } from './firebase';
import { cachedPseudo, rememberPseudo } from './pseudoCache';
import { canChangePseudo, deleteProfileData, reservePseudo } from './profiles';

/** Mot de passe exigé à la création du compte (Firebase n'en demande que 6). */
export const PASSWORD_MIN = 8;
/** Firebase exige une connexion récente pour supprimer un compte : on la vérifie avant d'effacer quoi que ce soit. */
const RECENT_LOGIN_MS = 4 * 60 * 1000;

type Listener = (account: Account | null) => void;

export function createFirebaseAuth(): AuthService {
  const listeners = new Set<Listener>();
  let current: Account | null = null;
  let watching = false;

  const emit = (account: Account | null) => {
    current = account;
    for (const l of listeners) l(account);
  };

  const accountOf = (user: User, pseudo: string | null): Account => ({ uid: user.uid, email: user.email, pseudo });

  async function refreshPseudo(kit: FirebaseKit, user: User): Promise<void> {
    const snap = await kit.dbApi.getDoc(kit.dbApi.doc(kit.db, 'profiles', user.uid));
    const pseudo = snap.exists() ? String(snap.get('pseudo')) : null;
    rememberPseudo(user.uid, pseudo);
    if (kit.auth.currentUser?.uid === user.uid) emit(accountOf(user, pseudo));
  }

  async function watch(): Promise<void> {
    if (watching) return;
    watching = true;
    try {
      const kit = await loadFirebase();
      kit.authApi.onAuthStateChanged(kit.auth, (user) => {
        if (!user) return emit(null);
        // Pseudo gardé sur l'appareil d'abord (utile hors ligne), puis relu sur le serveur.
        emit(accountOf(user, cachedPseudo(user.uid)));
        refreshPseudo(kit, user).catch(() => undefined);
      });
    } catch {
      watching = false;
      emit(null);
    }
  }

  async function signedInUser(): Promise<{ kit: FirebaseKit; user: User }> {
    const kit = await loadFirebase();
    const user = kit.auth.currentUser;
    if (!user) throw new OnlineFailure('refused');
    return { kit, user };
  }

  return {
    onChange(listener) {
      listeners.add(listener);
      if (watching) listener(current);
      else void watch();
      return () => listeners.delete(listener);
    },

    signInWithGoogle: () =>
      attemptVoid(async () => {
        const kit = await loadFirebase();
        await kit.authApi.signInWithPopup(kit.auth, new kit.authApi.GoogleAuthProvider());
      }),

    signIn: (email, password) =>
      attemptVoid(async () => {
        const kit = await loadFirebase();
        await kit.authApi.signInWithEmailAndPassword(kit.auth, email.trim(), password);
      }),

    signUp: (email, password) =>
      attemptVoid(async () => {
        if (password.length < PASSWORD_MIN) throw new OnlineFailure('weak-password');
        const kit = await loadFirebase();
        await kit.authApi.createUserWithEmailAndPassword(kit.auth, email.trim(), password);
      }),

    resetPassword: (email) =>
      attemptVoid(async () => {
        const kit = await loadFirebase();
        await kit.authApi.sendPasswordResetEmail(kit.auth, email.trim());
      }),

    signOut: () =>
      attemptVoid(async () => {
        const kit = await loadFirebase();
        await kit.authApi.signOut(kit.auth);
      }),

    canChangePseudo: () =>
      attempt(async () => {
        const { kit, user } = await signedInUser();
        return canChangePseudo(kit, user.uid);
      }),

    setPseudo: (raw) =>
      attemptVoid(async () => {
        const check = checkPseudo(raw);
        if (!check.ok) throw new OnlineFailure('refused');
        const { kit, user } = await signedInUser();
        await reservePseudo(kit, user.uid, check.pseudo, check.key).catch(async (e: unknown) => {
          // Pseudo déjà définitif, mais inconnu de cet appareil (profil non relu après une coupure) : on le relit.
          if (e instanceof OnlineFailure && e.error === 'pseudo-locked') await refreshPseudo(kit, user);
          throw e;
        });
        rememberPseudo(user.uid, check.pseudo);
        emit(accountOf(user, check.pseudo));
      }),

    deleteAccount: (): Promise<Outcome> =>
      attemptVoid(async () => {
        const { kit, user } = await signedInUser();
        const last = Date.parse(user.metadata.lastSignInTime ?? '');
        if (!(Date.now() - last < RECENT_LOGIN_MS)) throw new OnlineFailure('requires-recent-login');
        await deleteProfileData(kit, user.uid);
        await kit.authApi.deleteUser(user);
        rememberPseudo(user.uid, null);
      }),
  };
}

/** Service de l'application (Firebase n'est chargé qu'au premier usage). */
export const authService: AuthService = createFirebaseAuth();
