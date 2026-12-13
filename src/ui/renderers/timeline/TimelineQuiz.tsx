// Frise d'une partie : clic pour répondre, période allumée (frise muette), bonne réponse qui clignote.
import { useMemo, useState } from 'react';
import { evaluateClick, type AnswerResult, type QuestionView } from '../../../core/question';
import { currentEntry, type SessionState } from '../../../core/session';
import type { ChronologyTimelineTheme } from '../../../core/types';
import type { Marks } from '../marks';
import { Frise } from './Frise';

export interface TimelineQuizProps {
  readonly theme: ChronologyTimelineTheme;
  readonly session: SessionState;
  readonly view: QuestionView;
  readonly onAnswer: (result: AnswerResult) => void;
}

const NONE: Marks = new Map();

export function TimelineQuiz({ theme, session, view, onAnswer }: TimelineQuizProps) {
  const { index, feedback } = session;
  /** États posés par un clic, valables pour la seule question `index`. */
  const [clicked, setClicked] = useState<{ readonly index: number; readonly marks: Marks } | null>(null);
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
    <Frise
      theme={theme}
      marks={marks}
      live={view.input.kind === 'click' && !feedback}
      blank={view.map !== 'none' && !feedback}
      onPick={onPick}
    />
  );
}
