import { describe, expect, it } from 'vitest';
import { FR } from './i18n/pack';
import { DEFAULT_OPTIONS } from './options';
import { seededRng } from './random';
import { memoryStorage } from './records';
import { createRegistry, registry } from './registry';
import { clearGame, GAME_KEY, loadGame, saveGame } from './savedGame';
import { answer, isFinished, next, startSession, type SessionState } from './session';

const rng = seededRng(3);
const theme = registry.get('dep');
const mode = theme.modes.find((m) => m.id === 'nom2pref');
if (!mode) throw new Error('mode');

const start = () => startSession(theme, mode, DEFAULT_OPTIONS, rng);
const reply = (s: SessionState, ok: boolean) => answer(s, { ok, given: ok ? '' : 'Foix', note: null }, rng);
/** Joue `n` réponses (une fausse sur trois) et passe à la question suivante. */
function play(n: number): SessionState {
  let s = start();
  for (let i = 0; i < n; i++) s = next(reply(s, i % 3 !== 2));
  return s;
}

describe('partie interrompue', () => {
  it('se reprend à la même question, avec le même score et les mêmes erreurs', () => {
    const storage = memoryStorage();
    const s = play(6);
    saveGame(storage, s);
    const saved = loadGame(storage, registry);
    expect(saved?.session).toEqual(s);
    expect([saved?.theme.id, saved?.mode.id, saved?.session.index, saved?.session.score]).toEqual(['dep', 'nom2pref', 6, 4]);
  });

  it('ne garde rien tant qu’aucune réponse n’est donnée, sans effacer la partie précédente', () => {
    const storage = memoryStorage();
    saveGame(storage, start());
    expect(storage.data.has(GAME_KEY)).toBe(false);
    saveGame(storage, play(2));
    saveGame(storage, start());
    expect(loadGame(storage, registry)?.session.index).toBe(2);
  });

  it('ne repose pas une question déjà corrigée', () => {
    const storage = memoryStorage();
    saveGame(storage, reply(play(3), true));
    const s = loadGame(storage, registry)?.session;
    expect([s?.index, s?.score, s?.feedback]).toEqual([4, 3, null]);
  });

  it('mène au score si toutes les réponses étaient données', () => {
    const storage = memoryStorage();
    saveGame(storage, reply(play(9), true));
    const s = loadGame(storage, registry)?.session;
    expect(s && isFinished(s)).toBe(true);
  });

  it('garde la marque « erreurs seulement »', () => {
    const storage = memoryStorage();
    saveGame(storage, { ...play(2), replay: true });
    expect(loadGame(storage, registry)?.session.replay).toBe(true);
  });

  it('s’efface', () => {
    const storage = memoryStorage();
    saveGame(storage, play(2));
    clearGame(storage);
    expect(loadGame(storage, registry)).toBeNull();
  });

  it('est ignorée si le thème n’existe pas dans la langue, sans être perdue', () => {
    const storage = memoryStorage();
    saveGame(storage, play(2));
    const other = createRegistry({ ...FR, ready: [], locale: 'en' });
    expect(loadGame(storage, other)).toBeNull();
    expect(loadGame(storage, registry)).not.toBeNull();
  });
});

describe('sauvegarde abîmée', () => {
  const good = () => {
    const storage = memoryStorage();
    saveGame(storage, play(5));
    return JSON.parse(storage.data.get(GAME_KEY) ?? '') as Record<string, unknown>;
  };
  const load = (x: unknown) => loadGame(memoryStorage({ [GAME_KEY]: typeof x === 'string' ? x : JSON.stringify(x) }), registry);

  it('la sauvegarde de référence est valide', () => {
    expect(load(good())).not.toBeNull();
  });

  it.each<[string, Record<string, unknown>]>([
    ['thème inconnu', { themeId: 'xyz' }],
    ['mode inconnu', { modeId: 'xyz' }],
    ['mode d’un autre thème', { modeId: 'rcarte' }],
    ['réglage impossible', { opts: { ...DEFAULT_OPTIONS, count: 15 } }],
    ['réglages absents', { opts: null }],
    ['item retiré', { queue: [{ itemId: '999', kindId: 'nom2pref' }] }],
    ['type hérité de l’objet', { queue: [{ itemId: '01', kindId: 'toString' }] }],
    ['file vide', { queue: [] }],
    ['question au-delà de la file', { index: 11 }],
    ['index négatif', { index: -1 }],
    ['score gonflé', { score: 5 }],
    ['série impossible', { streak: 9 }],
    ['erreurs illisibles', { errors: 'x' }],
    ['marque absente', { replay: undefined }],
  ])('%s', (_label, patch) => {
    expect(load({ ...good(), ...patch })).toBeNull();
  });

  it.each(['', '{', 'null', '3', '[]'])('contenu « %s »', (raw) => {
    expect(load(raw)).toBeNull();
  });
});
