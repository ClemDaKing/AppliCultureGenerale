// Profils et pseudos dans Firestore.
//   profiles/{uid}  : { pseudo, key, boards, created }
//   pseudos/{key}   : { uid } (garantit l'unicité du pseudo)
//   boards/{board}/entries/{uid} : résultats (étape 7.4) ; `boards` les liste pour les mettre à jour ou les effacer.
import { OnlineFailure } from './errors';
import type { FirebaseKit } from './firebase';

/** Réserve le pseudo, libère l'ancien et recopie le nouveau dans les résultats déjà publiés. */
export async function reservePseudo(kit: FirebaseKit, uid: string, pseudo: string, key: string): Promise<void> {
  const { doc, runTransaction, serverTimestamp } = kit.dbApi;
  const profileRef = doc(kit.db, 'profiles', uid);
  const pseudoRef = doc(kit.db, 'pseudos', key);
  await runTransaction(kit.db, async (tx) => {
    const [profile, owner] = await Promise.all([tx.get(profileRef), tx.get(pseudoRef)]);
    if (owner.exists() && owner.get('uid') !== uid) throw new OnlineFailure('pseudo-taken');
    const oldKey = profile.exists() ? String(profile.get('key')) : null;
    const boards: string[] = profile.exists() ? (profile.get('boards') as string[]) : [];
    if (!owner.exists()) tx.set(pseudoRef, { uid });
    if (oldKey && oldKey !== key) tx.delete(doc(kit.db, 'pseudos', oldKey));
    if (profile.exists()) tx.update(profileRef, { pseudo, key });
    else tx.set(profileRef, { pseudo, key, boards, created: serverTimestamp() });
    for (const b of boards) tx.update(doc(kit.db, 'boards', b, 'entries', uid), { pseudo });
  });
}

/** Efface les résultats, la partie en cours, le pseudo et le profil. */
export async function deleteProfileData(kit: FirebaseKit, uid: string): Promise<void> {
  const { doc, getDoc, writeBatch } = kit.dbApi;
  const profileRef = doc(kit.db, 'profiles', uid);
  const profile = await getDoc(profileRef);
  const batch = writeBatch(kit.db);
  if (profile.exists()) {
    for (const b of profile.get('boards') as string[]) batch.delete(doc(kit.db, 'boards', b, 'entries', uid));
    batch.delete(doc(kit.db, 'pseudos', String(profile.get('key'))));
    batch.delete(profileRef);
  }
  batch.delete(doc(kit.db, 'starts', uid));
  await batch.commit();
}
