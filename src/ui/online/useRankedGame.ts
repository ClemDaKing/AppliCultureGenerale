// Parties classées : départ noté par le serveur au début, résultat envoyé à la fin.
import { useCallback, useRef, useState } from 'react';
import { rankingOf, unrankedMessage, type Board } from '../../core/online/formats';
import { minDurationMs } from '../../core/online/leaderboard';
import { onlineErrorMessage, type Outcome, type Placement } from '../../core/online/services';
import type { SessionState } from '../../core/session';
import type { Mode, Theme } from '../../core/types';
import { scoreService } from './firebaseScores';
import type { AccountState } from './useAccount';

/** Ce que l'écran de fin affiche à propos du classement. */
export type RankedResult =
  | { readonly kind: 'none' }
  | { readonly kind: 'invite' }
  | { readonly kind: 'unranked'; readonly message: string }
  | { readonly kind: 'sending' }
  | { readonly kind: 'sent'; readonly board: Board; readonly improved: boolean; readonly placement: Placement }
  | { readonly kind: 'failed'; readonly message: string };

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
    (game: number, theme: Theme, mode: Mode, session: SessionState) => {
      pending.current = null;
      latest.current = game;
      const ranking = rankingOf(theme, mode, session.opts, session.queue.length, session.replay);
      if (!signedIn) return setResult(ranking.ranked ? { kind: 'invite' } : { kind: 'none' });
      if (!ranking.ranked) return setResult({ kind: 'unranked', message: unrankedMessage(ranking.reason) });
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
    if (!started.ok) {
      const why =
        started.error === 'offline'
          ? 'pas de connexion au départ de la partie.'
          : started.error === 'refused'
            ? 'départ refusé (laissez quelques secondes entre deux parties).'
            : onlineErrorMessage(started.error);
      return set({ kind: 'failed', message: `Partie non classée : ${why}` });
    }
    if (Date.now() - p.t0 < minDurationMs(p.board.n)) {
      return set({ kind: 'failed', message: 'Partie non classée : trop rapide pour être prise en compte.' });
    }
    const r = await scoreService.submit(p.board, score);
    if (r.ok) set({ kind: 'sent', board: p.board, ...r.value });
    else set({ kind: 'failed', message: `Résultat non envoyé : ${onlineErrorMessage(r.error)}` });
  }, []);

  return { result, begin, finish };
}
