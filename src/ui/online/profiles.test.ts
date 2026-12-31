// Profils avec une fausse base en mémoire : ni réseau ni Firebase.
import { describe, expect, it } from 'vitest';
import type { FirebaseKit } from './firebase';
import { canChangePseudo, deleteProfileData, reservePseudo } from './profiles';

type Data = Readonly<Record<string, unknown>>;

/** `failAt` : numéro du lot (à partir de 1) dont l'envoi échoue. */
function fakeKit(initial: Readonly<Record<string, Data>>, failAt = 0) {
  const docs = new Map<string, Data>(Object.entries(initial));
  const commits: string[][] = [];
  let sent = 0;
  const snap = (path: string) => ({ exists: () => docs.has(path), get: (field: string) => docs.get(path)?.[field] });
  const dbApi = {
    doc: (_db: unknown, ...parts: string[]) => parts.join('/'),
    getDoc: async (path: string) => snap(path),
    serverTimestamp: () => 'maintenant',
    runTransaction: (_db: unknown, run: (tx: unknown) => Promise<void>) =>
      run({
        get: async (path: string) => snap(path),
        set: (path: string, data: Data) => docs.set(path, data),
        update: (path: string, data: Data) => docs.set(path, { ...docs.get(path), ...data }),
        delete: (path: string) => docs.delete(path),
      }),
    writeBatch: () => {
      const paths: string[] = [];
      return {
        delete: (path: string) => paths.push(path),
        commit: async () => {
          sent += 1;
          if (sent === failAt) throw new Error('coupure');
          for (const p of paths) docs.delete(p);
          commits.push(paths);
        },
      };
    },
  };
  return { kit: { db: {}, dbApi } as unknown as FirebaseKit, docs, commits };
}

function player(count: number): Record<string, Data> {
  const boards = Array.from({ length: count }, (_, i) => `b${i}`);
  return {
    'profiles/moi': { pseudo: 'Ancien', key: 'ancien', boards, created: 1 },
    'pseudos/ancien': { uid: 'moi' },
    'starts/moi': { board: 'b0' },
    ...Object.fromEntries(boards.map((b) => [`boards/${b}/entries/moi`, { pseudo: 'Ancien' }])),
  };
}

describe('changement de pseudo', () => {
  it('crée le profil au premier choix', async () => {
    const { kit, docs } = fakeKit({});
    expect(await canChangePseudo(kit, 'moi')).toBe(true);
    await reservePseudo(kit, 'moi', 'Nouveau', 'nouveau');
    expect(docs.get('profiles/moi')).toEqual({ pseudo: 'Nouveau', key: 'nouveau', boards: [], created: 'maintenant' });
    expect(docs.get('pseudos/nouveau')).toEqual({ uid: 'moi' });
  });

  it('reste possible sans résultat classé, et libère l’ancien pseudo', async () => {
    const { kit, docs } = fakeKit(player(0));
    expect(await canChangePseudo(kit, 'moi')).toBe(true);
    await reservePseudo(kit, 'moi', 'Nouveau', 'nouveau');
    expect(docs.get('profiles/moi')).toMatchObject({ pseudo: 'Nouveau', key: 'nouveau', created: 1 });
    expect(docs.has('pseudos/ancien')).toBe(false);
  });

  it('est refusé dès le premier résultat classé, sans rien modifier', async () => {
    const { kit, docs } = fakeKit(player(1));
    const before = new Map(docs);
    expect(await canChangePseudo(kit, 'moi')).toBe(false);
    await expect(reservePseudo(kit, 'moi', 'Nouveau', 'nouveau')).rejects.toMatchObject({ error: 'pseudo-locked' });
    expect(docs).toEqual(before);
  });

  it('refuse le pseudo d’un autre joueur', async () => {
    const { kit } = fakeKit({ ...player(0), 'pseudos/pris': { uid: 'autre' } });
    await expect(reservePseudo(kit, 'moi', 'Pris', 'pris')).rejects.toMatchObject({ error: 'pseudo-taken' });
  });
});

describe('suppression des données', () => {
  it('efface tout par petits lots, le profil en dernier', async () => {
    const { kit, docs, commits } = fakeKit({ ...player(481), 'boards/b0/entries/autre': { pseudo: 'Autre' } });
    await deleteProfileData(kit, 'moi');
    expect([...docs.keys()]).toEqual(['boards/b0/entries/autre']);
    expect(Math.max(...commits.map((c) => c.length))).toBeLessThanOrEqual(25);
    expect(commits.at(-1)).toContain('profiles/moi');
  });

  it('fonctionne sans profil : compte sans pseudo, ou suppression interrompue', async () => {
    const { kit, docs } = fakeKit({ 'starts/moi': { board: 'b0' } });
    await deleteProfileData(kit, 'moi');
    expect(docs.size).toBe(0);
  });

  it('peut être reprise après une coupure', async () => {
    const cut = fakeKit(player(60), 2);
    await expect(deleteProfileData(cut.kit, 'moi')).rejects.toThrow('coupure');
    expect(cut.docs.has('profiles/moi')).toBe(true);
    await deleteProfileData(cut.kit, 'moi');
    expect(cut.docs.size).toBe(0);
  });
});
