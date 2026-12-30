// Écran de partie : barre de progression, visuel du thème, question, réponse, verdict.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { describeQuestion, evaluateChoice, evaluateTyped, ficheOf, rightAnswer, type AnswerResult } from '../../core/question';
import { mathRng } from '../../core/random';
import { gameTitle } from '../../core/reviewGame';
import { currentEntry, hasNext, progress, type SessionState } from '../../core/session';
import type { Mode, Subject, Theme } from '../../core/types';
import { SubjectView } from '../Fiche';
import { useLanguage } from '../i18n/language';
import { QuizVisual } from '../renderers';
import { Choices } from './Choices';
import { Feedback } from './Feedback';
import { TypedAnswer } from './TypedAnswer';

/** Question rédigée (institutions) : trop longue pour la grande police des noms et des numéros. */
const isLong = (s: Subject) => s.kind === 'text' && s.text.length > 40;

interface Props {
  readonly theme: Theme;
  readonly mode: Mode;
  readonly session: SessionState;
  readonly onAnswer: (result: AnswerResult) => void;
  readonly onNext: () => void;
  readonly onQuit: () => void;
}

export function Quiz({ theme, mode, session, onAnswer, onNext, onQuit }: Props) {
  const { quiz: t } = useLanguage().t;
  const entry = currentEntry(session);
  const view = useMemo(() => describeQuestion(theme, entry, session.opts, mathRng), [theme, entry, session.opts]);
  const answered = session.feedback !== null;
  const [chosen, setChosen] = useState<{ readonly index: number; readonly value: string } | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  const typed = view.input.kind === 'typed';
  const p = progress(session);

  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true });
  }, [answered]);

  // Nouvelle question : le lecteur d'écran la lit, et le clavier repart d'elle (la saisie prend le focus elle-même).
  useEffect(() => {
    if (!typed) questionRef.current?.focus({ preventScroll: true });
  }, [session.index, typed]);

  const choose = useCallback((value: string) => {
    setChosen({ index: session.index, value });
    onAnswer(evaluateChoice(theme, entry, value));
  }, [session.index, theme, entry, onAnswer]);

  const type = (value: string) => {
    const result = evaluateTyped(theme, entry, value);
    if (result) onAnswer(result);
  };

  const input = view.input;
  return (
    <section id="quiz">
      <div className="qbar">
        <h2>{gameTitle(mode, session, t.errorsOnly)}</h2>
        {/* Même information que « Question 3 / 10 », juste après. */}
        <div className="progress" aria-hidden="true"><div style={{ width: `${p.ratio * 100}%` }} /></div>
        <span className="stat qcount"><span className="qword">{t.question} </span>{`${p.current} / ${p.total}`}</span>
        <span className="stat qscore">
          {t.score(p.score) + (p.streak ? ` · ${t.streak(p.streak)}` : '')}
        </span>
        <button className="btn qquit" onClick={onQuit} aria-label={t.stop}>
          <span className="qquit-text">{t.stopShort}</span>
          <span className="qquit-icon" aria-hidden="true">✕</span>
        </button>
      </div>
      <div className={view.map === 'none' ? 'qbody' : 'qbody withmap'}>
        <QuizVisual theme={theme} session={session} view={view} onAnswer={onAnswer} />
        <div className="qpanel">
          <div className="qhead" ref={questionRef} tabIndex={-1}>
            <span className="label">{view.label.replace(/ ([?!:;])/g, '\u00a0$1')}</span>
            <div className={isLong(view.subject) ? 'subject long' : 'subject'}><SubjectView subject={view.subject} /></div>
          </div>
          <p className="maphelp" hidden={view.map === 'none'}>{view.help}</p>
          <div>
            {input.kind === 'choices' && (
              <Choices
                choices={input.choices}
                display={input.display}
                right={rightAnswer(theme, entry)}
                chosen={chosen?.index === session.index ? chosen.value : null}
                answered={answered}
                onChoose={choose}
              />
            )}
            {input.kind === 'typed' && (
              <TypedAnswer key={session.index} placeholder={input.placeholder} disabled={answered} onSubmit={type} />
            )}
          </div>
          {/* Toujours présent, pour que le verdict soit annoncé quand il y arrive. */}
          <div role="status">
            {session.feedback && (
              <Feedback feedback={session.feedback} fiche={ficheOf(theme, entry.itemId)} theme={theme} />
            )}
          </div>
          {/* Barre collée en bas : sur téléphone, elle reste à l'écran même si la carte a fait défiler la page. */}
          <div className={session.feedback?.ok ? 'nextbar ok' : 'nextbar bad'} hidden={!answered}>
            <span className="nexthead" aria-hidden="true">{session.feedback?.head}</span>
            <button ref={nextRef} className="btn primary" onClick={onNext}>
              {hasNext(session) ? t.next : t.seeScore}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
