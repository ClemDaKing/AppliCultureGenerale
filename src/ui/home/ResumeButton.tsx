// Page d'un thème : reprendre la partie interrompue, ou voir son score si toutes les réponses étaient données.
import { gameTitle } from '../../core/reviewGame';
import type { SavedGame } from '../../core/savedGame';
import { isFinished, progress } from '../../core/session';
import { useLanguage } from '../i18n/language';

export function ResumeButton({ saved, onResume }: { readonly saved: SavedGame; readonly onResume: () => void }) {
  const { theme: t, quiz } = useLanguage().t;
  const { mode, session } = saved;
  const title = gameTitle(mode, session, quiz.errorsOnly);
  const p = progress(session);
  return (
    <button type="button" className="btn primary resume" onClick={onResume}>
      <span>{isFinished(session) ? t.resumeScore : t.resume}</span>
      <small>{isFinished(session) ? title : t.resumeAt(title, p.current, p.total)}</small>
    </button>
  );
}
