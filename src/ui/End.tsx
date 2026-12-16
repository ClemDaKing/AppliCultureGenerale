// Fin de partie : score, message, relance et liste des erreurs.
import type { ReactNode } from 'react';
import { ficheOf } from '../core/question';
import { summary, type SessionState } from '../core/session';
import type { Mode, Theme } from '../core/types';
import { Fiche } from './Fiche';

interface Props {
  readonly theme: Theme;
  readonly mode: Mode;
  readonly session: SessionState;
  readonly onReplayErrors: () => void;
  readonly onAgain: () => void;
  readonly onHome: () => void;
  /** Message sur le classement en ligne (ou rien). */
  readonly ranked?: ReactNode;
}

export function End({ theme, mode, session, onReplayErrors, onAgain, onHome, ranked }: Props) {
  const s = summary(session);
  const { errors } = session;
  return (
    <section id="end">
      <div className="end">
        <button className="btn back endtop" onClick={onHome}>← Accueil</button>
        <span className="label">{mode.title + (session.replay ? ' · erreurs' : '')}</span>
        <div className="score">{`${s.score} / ${s.total}`}</div>
        <h2>{s.message}</h2>
        {ranked}
        <div className="row">
          <button className="btn primary" hidden={errors.length === 0} onClick={onReplayErrors}>Rejouer mes erreurs</button>
          <button className="btn" onClick={onAgain}>Nouvelle partie</button>
          <button className="btn" onClick={onHome}>Accueil</button>
        </div>
        <div>
          {errors.length > 0 && (
            <>
              <span className="label">À revoir ({errors.length})</span>
              <div className="errs">
                {errors.map((e, i) => (
                  <div className="err" key={i}>
                    <Fiche fiche={ficheOf(theme, e.itemId)} />
                    {e.given && <small>{`votre réponse : ${e.given}`}</small>}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
