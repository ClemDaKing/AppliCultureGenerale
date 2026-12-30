// Profils et pseudos dans Firestore.
//   profiles/{uid}  : { pseudo, key, boards, created }
//   pseudos/{key}   : { uid } (garantit l'unicité du pseudo)
//   boards/{board}/entries/{uid} : résultats (étape 7.4) ; `boards` les liste pour figer le pseudo et pour les effacer.
import { DELETE_BATCH_SIZE, inBatches } from '../../core/online/batches';
import { pseudoLocked } from '../../core/online/pseudo';
import { OnlineFailure } from './errors';
import type { FirebaseKit } from './firebase';

/** Le pseudo peut changer tant que le joueur n'a aucun résultat classé. */
export async function canChangePseudo(kit: FirebaseKit, uid: string): Promise<boolean> {
  const profile = await kit.dbApi.getDoc(kit.dbApi.doc(kit.db, 'profiles', uid));
  return !profile.exists() || !pseudoLocked(profile.get('boards') as string[]);
}

/** Réserve le pseudo et libère l'ancien. Refusé dès le premier résultat classé (les règles du serveur le vérifient aussi). */
export async function reservePseudo(kit: FirebaseKit, uid: string, pseudo: string, key: string): Promise<void> {
  const { doc, runTransaction, serverTimestamp } = kit.dbApi;
  const profileRef = doc(kit.db, 'profiles', uid);
  const pseudoRef = doc(kit.db, 'pseudos', key);
  await runTransaction(kit.db, async (tx) => {
    const [profile, owner] = await Promise.all([tx.get(profileRef), tx.get(pseudoRef)]);
    if (profile.exists() && pseudoLocked(profile.get('boards') as string[])) throw new OnlineFailure('pseudo-locked');
    if (owner.exists() && owner.get('uid') !== uid) throw new OnlineFailure('pseudo-taken');
    const oldKey = profile.exists() ? String(profile.get('key')) : null;
    if (!owner.exists()) tx.set(pseudoRef, { uid });
    if (oldKey && oldKey !== key) tx.delete(doc(kit.db, 'pseudos', oldKey));
    if (profile.exists()) tx.update(profileRef, { pseudo, key });
    else tx.set(profileRef, { pseudo, key, boards: [], created: serverTimestamp() });
  });
}

/**
 * Efface les résultats par petits lots, puis la partie en cours, le pseudo et le profil.
 * Le profil, qui liste les résultats, part en dernier : après un échec, il suffit de recommencer.
 */
export async function deleteProfileData(kit: FirebaseKit, uid: string): Promise<void> {
  const { doc, getDoc, writeBatch } = kit.dbApi;
  const profileRef = doc(kit.db, 'profiles', uid);
  const profile = await getDoc(profileRef);
  const boards = profile.exists() ? (profile.get('boards') as string[]) : [];
  for (const group of inBatches(boards, DELETE_BATCH_SIZE)) {
    const batch = writeBatch(kit.db);
    for (const b of group) batch.delete(doc(kit.db, 'boards', b, 'entries', uid));
    await batch.commit();
  }
  const last = writeBatch(kit.db);
  if (profile.exists()) {
    last.delete(doc(kit.db, 'pseudos', String(profile.get('key'))));
    last.delete(profileRef);
  }
  last.delete(doc(kit.db, 'starts', uid));
  await last.commit();
}
