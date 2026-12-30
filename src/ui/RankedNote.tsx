// Fin de partie : place obtenue dans le classement, ou pourquoi la partie n'est pas classée.
import { assertNever } from '../core/assertNever';
import { boardLabel } from '../core/online/formats';
import { useLanguage, type Language } from './i18n/language';
import type { RankedFailure, RankedResult } from './online/useRankedGame';

interface Props {
  readonly result: RankedResult;
  readonly onAccount: () => void;
  readonly onBoard: () => void;
}

function failureText(f: RankedFailure, { engine, t }: Language): string {
  const { ranked } = t.online;
  switch (f.at) {
    case 'start':
      if (f.error === 'offline') return ranked.startOffline;
      return f.error === 'refused' ? ranked.startRefused : ranked.startFailed(engine.errors[f.error]);
    case 'speed':
      return ranked.tooFast;
    case 'submit':
      return ranked.notSent(engine.errors[f.error]);
    default:
      return assertNever(f);
  }
}

export function RankedNote({ result, onAccount, onBoard }: Props) {
  const language = useLanguage();
  const { engine, formats, t: { online: { ranked: t } } } = language;
  switch (result.kind) {
    case 'none':
      return null;
    case 'invite':
      return (
        <p className="ranked muted">
          {t.invite}{' '}
          <button type="button" className="linkbtn" onClick={onAccount}>{t.signIn}</button>
        </p>
      );
    case 'unranked':
      return <p className="ranked muted">{engine.unranked[result.reason]}</p>;
    case 'sending':
      return <p className="ranked muted" role="status">{t.sending}</p>;
    case 'failed':
      return <p className="ranked alert" role="status">{failureText(result.failure, language)}</p>;
    case 'sent': {
      const { entry, rank } = result.placement;
      const board = boardLabel(result.board, engine);
      return (
        <p className="ranked notice" role="status">
          {result.improved
            ? t.improved(formats.rank(rank), board)
            : t.kept({ score: entry.score, n: entry.n, time: formats.duration(entry.ms), rank: formats.rank(rank), board })}{' '}
          <button type="button" className="linkbtn" onClick={onBoard}>{t.see}</button>
        </p>
      );
    }
    default:
      return assertNever(result);
  }
}
