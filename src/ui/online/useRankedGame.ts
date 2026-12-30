// Parties classées : départ noté par le serveur au début, résultat envoyé à la fin.
import { useCallback, useRef, useState } from 'react';
import { rankingOf, type Board, type UnrankedReason } from '../../core/online/formats';
import { minDurationMs } from '../../core/online/leaderboard';
import type { OnlineError, Outcome, Placement } from '../../core/online/services';
import type { SessionState } from '../../core/session';
import type { Mode, Theme } from '../../core/types';
import { scoreService } from './firebaseScores';
import type { AccountState } from './useAccount';

/** Pourquoi une partie classée n'a pas compté : départ refusé, trop rapide, ou envoi raté. */
export type RankedFailure =
  | { readonly at: 'start' | 'submit'; readonly error: OnlineError }
  | { readonly at: 'speed' };

/** Ce que l'écran de fin affiche à propos du classement. */
export type RankedResult =
  | { readonly kind: 'none' }
  | { readonly kind: 'invite' }
  | { readonly kind: 'unranked'; readonly reason: UnrankedReason }
  | { readonly kind: 'sending' }
  | { readonly kind: 'sent'; readonly board: Board; readonly improved: boolean; readonly placement: Placement }
  | { readonly kind: 'failed'; readonly failure: RankedFailure };

interface Pending {
  readonly game: number;
  readonly board: Board;
  readonly started: Promise<Outcome>;
  readonly t0: number;
}

export function useRankedGame(account: AccountState) {
  const [result, setResult] = useState<RankedResult>({ kind: 'none' });
  const pending = useRef<Pending | null>(null);
  /** Dernière partie commencée : le résultat d'une partie plus ancienne n'est plus affiché. */
  const latest = useRef(0);
  const signedIn = account.status === 'in' && account.account.pseudo !== null;

  /** Début d'une partie (`game` : son numéro). */
  const begin = useCallback(
    (game: number, theme: Theme, mode: Mode, session: SessionState, resumed: boolean) => {
      pending.current = null;
      latest.current = game;
      const ranking = rankingOf(theme, mode, session.opts, session.queue.length, session.replay, resumed);
      if (!signedIn) return setResult(ranking.ranked ? { kind: 'invite' } : { kind: 'none' });
      if (!ranking.ranked) return setResult({ kind: 'unranked', reason: ranking.reason });
      setResult({ kind: 'sending' });
      pending.current = { game, board: ranking.board, started: scoreService.start(ranking.board), t0: Date.now() };
    },
    [signedIn],
  );

  /** Fin de la partie `game` : envoie le score si elle était classée. */
  const finish = useCallback(async (game: number, score: number) => {
    const p = pending.current;
    if (!p || p.game !== game) return;
    pending.current = null;
    const started = await p.started;
    const set = (r: RankedResult) => {
      if (latest.current === game) setResult(r);
    };
    if (!started.ok) return set({ kind: 'failed', failure: { at: 'start', error: started.error } });
    if (Date.now() - p.t0 < minDurationMs(p.board.n)) {
      return set({ kind: 'failed', failure: { at: 'speed' } });
    }
    const r = await scoreService.submit(p.board, score);
    if (r.ok) set({ kind: 'sent', board: p.board, ...r.value });
    else set({ kind: 'failed', failure: { at: 'submit', error: r.error } });
  }, []);

  return { result, begin, finish };
}
