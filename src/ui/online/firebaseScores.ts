// Classements avec Firestore :
//   starts/{uid}                  : partie classée en cours { board, n, at = heure du serveur }
//   boards/{board}/entries/{uid}  : meilleur résultat { pseudo, score, n, ms, at }
// Les règles du serveur (firebase/firestore.rules) refusent tout résultat impossible.
import type { DocumentSnapshot, Firestore } from 'firebase/firestore/lite';
import type { Board } from '../../core/online/formats';
import { improves, TOP_SIZE, type LeaderEntry } from '../../core/online/leaderboard';
import type { Placement, ScoreService } from '../../core/online/services';
import { attempt, attemptVoid, OnlineFailure } from './errors';
import { loadFirebase, type FirebaseKit } from './firebase';

function entryOf(snap: DocumentSnapshot): LeaderEntry {
  const at = snap.get('at') as { toMillis(): number } | null;
  return {
    uid: snap.id,
    pseudo: String(snap.get('pseudo')),
    score: Number(snap.get('score')),
    n: Number(snap.get('n')),
    ms: Number(snap.get('ms')),
    at: at ? at.toMillis() : 0,
  };
}

async function signedIn(): Promise<{ kit: FirebaseKit; uid: string }> {
  const kit = await loadFirebase();
  const uid = kit.auth.currentUser?.uid;
  if (!uid) throw new OnlineFailure('refused');
  return { kit, uid };
}

const entries = (kit: FirebaseKit, boardId: string) => kit.dbApi.collection(kit.db as Firestore, 'boards', boardId, 'entries');

/** Rang d'un résultat : les résultats strictement meilleurs, comptés par le serveur. */
async function placementOf(kit: FirebaseKit, boardId: string, entry: LeaderEntry): Promise<Placement> {
  const { getCount, query, where } = kit.dbApi;
  const col = entries(kit, boardId);
  const [better, faster] = await Promise.all([
    getCount(query(col, where('score', '>', entry.score))),
    getCount(query(col, where('score', '==', entry.score), where('ms', '<', entry.ms))),
  ]);
  return { entry, rank: 1 + better.data().count + faster.data().count };
}

export function createFirebaseScores(): ScoreService {
  /** Heure de départ sur l'appareil, par classement (la durée envoyée ; le serveur la contrôle). */
  const startedAt = new Map<string, number>();

  return {
    start: (board) =>
      attemptVoid(async () => {
        const { kit, uid } = await signedIn();
        const t = Date.now();
        await kit.dbApi.setDoc(kit.dbApi.doc(kit.db, 'starts', uid), { board: board.id, n: board.n, at: kit.dbApi.serverTimestamp() });
        startedAt.clear();
        startedAt.set(board.id, t);
      }),

    submit: (board: Board, score: number) =>
      attempt(async () => {
        const t0 = startedAt.get(board.id);
        if (t0 === undefined) throw new OnlineFailure('refused');
        startedAt.delete(board.id);
        const ms = Math.round(Date.now() - t0);
        const { kit, uid } = await signedIn();
        const { doc, getDoc, writeBatch, serverTimestamp, arrayUnion } = kit.dbApi;
        const ref = doc(entries(kit, board.id), uid);
        const [old, profile] = await Promise.all([getDoc(ref), getDoc(doc(kit.db, 'profiles', uid))]);
        if (!profile.exists()) throw new OnlineFailure('refused');
        const prev = old.exists() ? entryOf(old) : null;
        const improved = improves(prev, { score, ms });
        const batch = writeBatch(kit.db);
        batch.delete(doc(kit.db, 'starts', uid));
        if (improved) {
          batch.set(ref, { pseudo: String(profile.get('pseudo')), score, n: board.n, ms, at: serverTimestamp() });
          batch.update(profile.ref, { boards: arrayUnion(board.id) });
        }
        await batch.commit();
        const best: LeaderEntry = improved || !prev ? { uid, pseudo: String(profile.get('pseudo')), score, n: board.n, ms, at: Date.now() } : prev;
        return { improved, placement: await placementOf(kit, board.id, best) };
      }),

    top: (boardId, size = TOP_SIZE) =>
      attempt(async () => {
        const kit = await loadFirebase();
        const { getDocs, limit, orderBy, query } = kit.dbApi;
        const snap = await getDocs(query(entries(kit, boardId), orderBy('score', 'desc'), orderBy('ms', 'asc'), limit(size)));
        return snap.docs.map(entryOf);
      }),

    mine: (boardId) =>
      attempt(async () => {
        const kit = await loadFirebase();
        await kit.auth.authStateReady();
        const uid = kit.auth.currentUser?.uid;
        if (!uid) return null;
        const snap = await kit.dbApi.getDoc(kit.dbApi.doc(entries(kit, boardId), uid));
        return snap.exists() ? placementOf(kit, boardId, entryOf(snap)) : null;
      }),
  };
}

/** Service de l'application. */
export const scoreService: ScoreService = createFirebaseScores();
