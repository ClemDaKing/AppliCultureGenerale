// Grille d'une partie : clic pour répondre, case allumée (tableau muet), bonne réponse qui clignote.
import { useMemo, useState } from 'react';
import { evaluateClick, type AnswerResult, type QuestionView } from '../../../core/question';
import { currentEntry, type SessionState } from '../../../core/session';
import type { StructuredMatrixTheme } from '../../../core/types';
import type { Marks } from '../marks';
import { MatrixGrid } from './MatrixGrid';

export interface MatrixQuizProps {
  readonly theme: StructuredMatrixTheme;
  readonly session: SessionState;
  readonly view: QuestionView;
  readonly onAnswer: (result: AnswerResult) => void;
}

const NONE: Marks = new Map();

export function MatrixQuiz({ theme, session, view, onAnswer }: MatrixQuizProps) {
  const { index, feedback } = session;
  /** États posés par un clic, valables pour la seule question `index`. */
  const [clicked, setClicked] = useState<{ readonly index: number; readonly marks: Marks } | null>(null);
  const active = useMemo(() => new Set(theme.pool(session.opts).map((it) => it.id)), [theme, session.opts]);
  const lit: Marks = useMemo(() => (view.map === 'lit' ? new Map([[view.itemId, 'lit']]) : NONE), [view]);
  const marks = clicked?.index === index ? clicked.marks : lit;

  const onPick = (id: string) => {
    if (feedback) return;
    const entry = currentEntry(session);
    const result = evaluateClick(theme, entry, id);
    if (!result) return;
    const next = new Map(marks);
    next.set(entry.itemId, result.ok ? 'ok' : 'hint');
    if (!result.ok) next.set(id, 'bad');
    setClicked({ index, marks: next });
    onAnswer(result);
  };

  return (
    <MatrixGrid
      theme={theme}
      marks={marks}
      live={view.input.kind === 'click' && !feedback}
      blank={view.map === 'lit'}
      active={active}
      onPick={onPick}
    />
  );
}
