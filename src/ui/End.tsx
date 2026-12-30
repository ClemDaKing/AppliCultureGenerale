// Fin de partie : score, message, relance et liste des erreurs.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ficheOf } from '../core/question';
import type { RecordResult } from '../core/records';
import { gameTitle } from '../core/reviewGame';
import { summary, type SessionState } from '../core/session';
import type { Mode, Theme } from '../core/types';
import { Fiche } from './Fiche';
import { useLanguage } from './i18n/language';
import { RecordNote } from './RecordNote';

interface Props {
  readonly theme: Theme;
  readonly mode: Mode;
  readonly session: SessionState;
  readonly onReplayErrors: () => void;
  /** `null` : plus rien à revoir. */
  readonly onAgain: (() => void) | null;
  readonly onHome: () => void;
  /** Effet sur le record (`null` : erreurs rejouées, qui ne comptent pas). */
  readonly record?: RecordResult | null;
  /** Message sur le classement en ligne (ou rien). */
  readonly ranked?: ReactNode;
}

const ERRORS_SHOWN = 5;

export function End({ theme, mode, session, onReplayErrors, onAgain, onHome, record, ranked }: Props) {
  const { engine, t: { end: t, quiz } } = useLanguage();
  const s = summary(session, engine);
  const { errors } = session;
  /** Au-delà de 5 erreurs, la liste est repliée : les suivantes s'affichent à la demande. */
  const [all, setAll] = useState(false);
  /** Le bouton « Suivant » vient de disparaître : le focus passe au score, qui est lu. */
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  const shown = all ? errors : errors.slice(0, ERRORS_SHOWN);
  return (
    <section id="end">
      <div className="end">
        <button className="btn back endtop" onClick={onHome}>{t.back}</button>
        <div className="endhead" ref={head} tabIndex={-1}>
          <span className="label">{gameTitle(mode, session, quiz.errorsOnly)}</span>
          <div className="score">{`${s.score} / ${s.total}`}</div>
          <h2>{s.message}</h2>
          {record && <RecordNote result={record} />}
        </div>
        {ranked}
        <div className="row">
          <button className="btn primary" hidden={errors.length === 0} onClick={onReplayErrors}>{t.replay}</button>
          {onAgain && <button className="btn" onClick={onAgain}>{t.again}</button>}
          <button className="btn" onClick={onHome}>{t.home}</button>
        </div>
        <div>
          {errors.length > 0 && (
            <>
              <span className="label">{t.toReview(errors.length)}</span>
              <div className="errs">
                {shown.map((e, i) => (
                  <div className="err" key={i}>
                    <Fiche fiche={ficheOf(theme, e.itemId)} />
                    {e.given && <small>{t.yourAnswer(e.given)}</small>}
                  </div>
                ))}
              </div>
              {shown.length < errors.length && (
                <button type="button" className="btn small moreerrs" onClick={() => setAll(true)}>
                  {t.showOthers(errors.length - shown.length)}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
