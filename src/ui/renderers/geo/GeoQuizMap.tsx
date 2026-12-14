// Carte d'une partie : clic pour répondre, item allumé, bonne réponse qui clignote.
import { useEffect, useMemo, useRef, useState } from 'react';
import { evaluateClick, type AnswerResult, type QuestionView } from '../../../core/question';
import { currentEntry, type SessionState } from '../../../core/session';
import type { GeoMapTheme } from '../../../core/types';
import { isSmall } from '../../../core/viewBox';
import { GeoMap, type MapHandle } from './GeoMap';
import type { Marks } from './GeoPaths';

export interface GeoQuizMapProps {
  readonly theme: GeoMapTheme;
  readonly session: SessionState;
  readonly view: QuestionView;
  readonly onAnswer: (result: AnswerResult) => void;
}

const NONE: Marks = new Map();

export function GeoQuizMap({ theme, session, view, onAnswer }: GeoQuizMapProps) {
  const map = useRef<MapHandle>(null);
  const { index, feedback } = session;
  /** États posés par un clic, valables pour la seule question `index`. */
  const [clicked, setClicked] = useState<{ readonly index: number; readonly marks: Marks } | null>(null);

  const visible = useMemo(
    () => (theme.layer.kind === 'line' ? new Set(theme.pool(session.opts).map((it) => it.id)) : undefined),
    [theme, session.opts],
  );

  useEffect(() => {
    // Une petite zone allumée (Delaware…) serait invisible : on zoome dessus.
    const box = view.map === 'lit' && theme.layer.kind === 'area' ? map.current?.boxOf(view.itemId) : null;
    if (box && isSmall(box)) map.current?.zoomTo([view.itemId], 200);
    else map.current?.reset();
  }, [index, view, theme]);

  const lit: Marks = useMemo(() => (view.map === 'lit' ? new Map([[view.itemId, 'lit']]) : NONE), [view]);
  const marks = clicked?.index === index ? clicked.marks : lit;

  const onPick = (id: string) => {
    if (feedback) return;
    const entry = currentEntry(session);
    const result = evaluateClick(theme, entry, id);
    if (!result) return;
    const next = new Map(marks);
    next.set(entry.itemId, result.ok ? 'ok' : 'hint');
    if (!result.ok) {
      next.set(id, 'bad');
      const box = map.current?.boxOf(entry.itemId);
      if (theme.layer.kind === 'area' && box && isSmall(box)) map.current?.zoomTo([entry.itemId, id], 200);
    }
    setClicked({ index, marks: next });
    onAnswer(result);
  };

  return (
    <GeoMap
      ref={map}
      theme={theme}
      marks={marks}
      live={view.input.kind === 'click' && !feedback}
      dimmed={view.map === 'lit'}
      visible={visible}
      onPick={onPick}
    />
  );
}
