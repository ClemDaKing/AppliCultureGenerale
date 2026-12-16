// Chargement d'un classement : la tête et ma place, demandées ensemble au serveur.
import { useEffect, useState } from 'react';
import type { LeaderEntry } from '../../core/online/leaderboard';
import { onlineErrorMessage, type Placement } from '../../core/online/services';
import { standings, type StandingRow } from '../../core/online/standings';
import { scoreService } from '../online/firebaseScores';

export type BoardState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly message: string }
  | { readonly kind: 'ready'; readonly rows: readonly StandingRow[] };

export function useBoard(boardId: string, signedIn: boolean): BoardState {
  const [state, setState] = useState<BoardState>({ kind: 'loading' });

  useEffect(() => {
    let live = true;
    setState({ kind: 'loading' });
    const none = Promise.resolve({ ok: true as const, value: null });
    void Promise.all([scoreService.top(boardId), signedIn ? scoreService.mine(boardId) : none]).then(([top, mine]) => {
      if (!live) return;
      if (!top.ok) {
        const message = top.error === 'offline' ? 'Classement indisponible hors ligne.' : onlineErrorMessage(top.error);
        return setState({ kind: 'failed', message });
      }
      const me: Placement | null = mine.ok ? mine.value : null;
      setState({ kind: 'ready', rows: standings(top.value as readonly LeaderEntry[], me) });
    });
    return () => {
      live = false;
    };
  }, [boardId, signedIn]);

  return state;
}
