// Chargement de Firebase à la demande : rien n'est téléchargé tant que personne ne se connecte.
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore/lite';
import type { Locale } from '../../core/i18n/locale';
import { firebaseConfig } from './firebaseConfig';

export interface FirebaseKit {
  readonly auth: Auth;
  readonly db: Firestore;
  readonly authApi: typeof import('firebase/auth');
  readonly dbApi: typeof import('firebase/firestore/lite');
}

let kit: Promise<FirebaseKit> | null = null;
/** Langue des e-mails et de la fenêtre de connexion. */
let language: Locale = 'fr';

export function setAuthLanguage(locale: Locale): void {
  language = locale;
  kit?.then(({ auth }) => { auth.languageCode = locale; }, () => undefined);
}

async function init(): Promise<FirebaseKit> {
  const [{ initializeApp }, authApi, dbApi] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore/lite'),
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = authApi.initializeAuth(app, {
    persistence: [authApi.indexedDBLocalPersistence, authApi.browserLocalPersistence],
    popupRedirectResolver: authApi.browserPopupRedirectResolver,
  });
  auth.languageCode = language;
  return { auth, db: dbApi.getFirestore(app), authApi, dbApi: dbApi };
}

/** Firebase initialisé une seule fois ; un échec (hors ligne) permet de réessayer plus tard. */
export function loadFirebase(): Promise<FirebaseKit> {
  kit ??= init().catch((e: unknown) => {
    kit = null;
    throw e;
  });
  return kit;
}
