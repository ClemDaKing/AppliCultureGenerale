// Fin de partie : score, message, relance et liste des erreurs.
import { useState, type ReactNode } from 'react';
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

const ERRORS_SHOWN = 5;

export function End({ theme, mode, session, onReplayErrors, onAgain, onHome, ranked }: Props) {
  const s = summary(session);
  const { errors } = session;
  /** Au-delà de 5 erreurs, la liste est repliée : les suivantes s'affichent à la demande. */
  const [all, setAll] = useState(false);
  const shown = all ? errors : errors.slice(0, ERRORS_SHOWN);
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
                {shown.map((e, i) => (
                  <div className="err" key={i}>
                    <Fiche fiche={ficheOf(theme, e.itemId)} />
                    {e.given && <small>{`votre réponse : ${e.given}`}</small>}
                  </div>
                ))}
              </div>
              {shown.length < errors.length && (
                <button type="button" className="btn small moreerrs" onClick={() => setAll(true)}>
                  {`Afficher les ${errors.length - shown.length} autres`}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
