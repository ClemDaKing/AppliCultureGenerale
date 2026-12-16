// Fin de partie : place obtenue dans le classement, ou pourquoi la partie n'est pas classée.
import { assertNever } from '../core/assertNever';
import { boardLabel } from '../core/online/formats';
import { formatDuration, rankLabel } from '../core/online/leaderboard';
import type { RankedResult } from './online/useRankedGame';

interface Props {
  readonly result: RankedResult;
  readonly onAccount: () => void;
  readonly onBoard: () => void;
}

export function RankedNote({ result, onAccount, onBoard }: Props) {
  switch (result.kind) {
    case 'none':
      return null;
    case 'invite':
      return (
        <p className="ranked muted">
          Connectez-vous pour figurer dans les classements.{' '}
          <button type="button" className="linkbtn" onClick={onAccount}>Se connecter</button>
        </p>
      );
    case 'unranked':
      return <p className="ranked muted">{result.message}</p>;
    case 'sending':
      return <p className="ranked muted" role="status">Envoi au classement…</p>;
    case 'failed':
      return <p className="ranked alert" role="status">{result.message}</p>;
    case 'sent': {
      const { entry, rank } = result.placement;
      const board = `« ${boardLabel(result.board)} »`;
      return (
        <p className="ranked notice" role="status">
          {result.improved
            ? `Nouveau meilleur résultat : ${rankLabel(rank)} du classement ${board}.`
            : `Votre meilleur résultat (${entry.score} / ${entry.n} en ${formatDuration(entry.ms)}) reste ${rankLabel(rank)} du classement ${board}.`}{' '}
          <button type="button" className="linkbtn" onClick={onBoard}>Voir le classement</button>
        </p>
      );
    }
    default:
      return assertNever(result);
  }
}
