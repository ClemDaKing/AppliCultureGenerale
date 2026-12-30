// Partie interrompue, gardée sur l'appareil pour être reprise : une seule, la dernière jouée.
// Tout ce qui est relu est vérifié : une sauvegarde abîmée ou devenue impossible (item retiré…) est ignorée.
import { engine } from './i18n/fr/engine';
import type { EngineTexts } from './i18n/texts';
import { read, write, type StorageAdapter } from './records';
import type { ThemeRegistry } from './registry';
import { modeOf } from './reviewGame';
import { next, type ErrorEntry, type SessionState } from './session';
import type { QueueEntry } from './queue';
import { CONTINENTS } from './themes/countries';
import type { GameOptions, Mode, Theme } from './types';

export const GAME_KEY = 'ecolier:partie';

export interface SavedGame {
  readonly theme: Theme;
  readonly mode: Mode;
  /** Prête à continuer : pas de verdict en attente ; terminée si toutes les réponses étaient données. */
  readonly session: SessionState;
}

/** Valeurs possibles de chaque réglage. */
const OPTIONS: { readonly [K in keyof GameOptions]: readonly GameOptions[K][] } = {
  count: [10, 20, 'all'],
  style: ['qcm', 'type'],
  dom: [true, false],
  grands: [true, false],
  continent: ['all', ...CONTINENTS],
  elements: [20, 36, 'all'],
  films: ['all', 'fr', 'etranger', 'primes'],
};

type Fields = Readonly<Record<string, unknown>>;
const isObject = (x: unknown): x is Fields => typeof x === 'object' && x !== null;
const isCount = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;

function isOptions(x: unknown): x is GameOptions {
  return isObject(x) && Object.entries(OPTIONS).every(([k, values]) => (values as readonly unknown[]).includes(x[k]));
}

/** Enregistre la partie, si au moins une réponse a été donnée. Une question déjà corrigée est passée. */
export function saveGame(storage: StorageAdapter, session: SessionState): void {
  const s = next(session);
  if (s.index === 0) return;
  const { themeId, modeId, opts, queue, index, score, streak, errors, replay } = s;
  write(storage, GAME_KEY, { themeId, modeId, opts, queue, index, score, streak, errors, replay });
}

export function clearGame(storage: StorageAdapter): void {
  write(storage, GAME_KEY, null);
}

/** Partie à reprendre, ou `null` : aucune, illisible, ou d'un thème absent de la langue courante. */
export function loadGame(storage: StorageAdapter, registry: Pick<ThemeRegistry, 'has' | 'get'>, t: EngineTexts = engine): SavedGame | null {
  const x = read(storage, GAME_KEY);
  if (!isObject(x) || typeof x.themeId !== 'string' || !registry.has(x.themeId)) return null;
  const theme = registry.get(x.themeId);
  const mode = modeOf(theme, x.modeId, t);
  const { opts, queue, errors, index, score, streak, replay } = x;
  if (!mode || !isOptions(opts) || typeof replay !== 'boolean') return null;
  if (!isCount(index) || !isCount(score) || !isCount(streak) || streak > score) return null;

  const ids = new Set(theme.items.map((it) => it.id));
  const isEntry = (e: unknown): e is QueueEntry =>
    isObject(e) && typeof e.itemId === 'string' && ids.has(e.itemId) && typeof e.kindId === 'string' && Object.hasOwn(theme.kinds, e.kindId);
  const isError = (e: unknown): e is ErrorEntry => isEntry(e) && typeof (e as unknown as Fields).given === 'string';
  if (!Array.isArray(queue) || !queue.every(isEntry) || !Array.isArray(errors) || !errors.every(isError)) return null;
  // Chaque question passée est soit juste, soit dans les erreurs.
  if (index === 0 || index > queue.length || score + errors.length !== index) return null;

  return { theme, mode, session: { themeId: theme.id, modeId: mode.id, opts, queue, index, score, streak, errors, replay, feedback: null } };
}
