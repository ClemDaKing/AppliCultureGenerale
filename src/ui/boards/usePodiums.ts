// Podiums des jeux d'un thème : chargés quand le thème arrive à l'écran, gardés le temps de la visite.
import { useEffect, useRef, useState } from 'react';
import { preferredBoard, type Board } from '../../core/online/formats';
import { onlineErrorMessage } from '../../core/online/services';
import { standings, type StandingRow } from '../../core/online/standings';
import { DEFAULT_OPTIONS } from '../../core/options';
import type { Mode, Theme } from '../../core/types';
import { scoreService } from '../online/firebaseScores';

export const PODIUM_SIZE = 3;

export type PodiumState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly message: string }
  | { readonly kind: 'ready'; readonly rows: readonly StandingRow[] };

export interface Podium {
  readonly mode: Mode;
  /** Classement montré : celui des réglages par défaut. */
  readonly board: Board;
  readonly state: PodiumState;
}

/** Podiums déjà lus (par classement), partagés entre les thèmes pendant la visite. */
const cache = new Map<string, PodiumState>();

async function load(board: Board): Promise<PodiumState> {
  const cached = cache.get(board.id);
  if (cached?.kind === 'ready') return cached;
  const r = await scoreService.top(board.id, PODIUM_SIZE);
  const state: PodiumState = r.ok
    ? { kind: 'ready', rows: standings(r.value, null) }
    : { kind: 'failed', message: r.error === 'offline' ? 'Classement indisponible hors ligne.' : onlineErrorMessage(r.error) };
  if (state.kind === 'ready') cache.set(board.id, state);
  return state;
}

/** `ref` : l'élément du thème ; les podiums sont demandés quand il devient visible. */
export function usePodiums(theme: Theme) {
  const ref = useRef<HTMLElement>(null);
  const boards = theme.modes.flatMap((mode) => {
    const board = preferredBoard(theme, mode, DEFAULT_OPTIONS);
    return board ? [{ mode, board }] : [];
  });
  const initial = () => new Map(boards.map(({ board }) => [board.id, cache.get(board.id) ?? { kind: 'loading' as const }]));
  const [states, setStates] = useState<ReadonlyMap<string, PodiumState>>(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      for (const { board } of boards) {
        void load(board).then((state) => {
          if (live) setStates((prev) => new Map(prev).set(board.id, state));
        });
      }
    }, { rootMargin: '200px' });
    observer.observe(el);
    return () => {
      live = false;
      observer.disconnect();
    };
    // Les classements ne dépendent que du thème.
  }, [theme.id]);

  const podiums: readonly Podium[] = boards.map(({ mode, board }) => ({ mode, board, state: states.get(board.id) ?? { kind: 'loading' } }));
  return { ref, podiums };
}
