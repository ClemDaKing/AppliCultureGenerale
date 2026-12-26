// Carte d'une partie : clic pour répondre, item allumé, bonne réponse qui clignote.
import { useEffect, useMemo, useRef, useState } from 'react';
import { assertNever } from '../../../core/assertNever';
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
/** Distance (unités de la carte) en dessous de laquelle deux points se confondent à l'écran. */
const NEAR_POINTS = 60;

export function GeoQuizMap({ theme, session, view, onAnswer }: GeoQuizMapProps) {
  const map = useRef<MapHandle>(null);
  const { index, feedback } = session;
  /** États posés par un clic, valables pour la seule question `index`. */
  const [clicked, setClicked] = useState<{ readonly index: number; readonly marks: Marks } | null>(null);

  /** Lignes affichées : seulement celles du réservoir (les 5 grands fleuves…). */
  const visible = useMemo(() => {
    switch (theme.layer.kind) {
      case 'line': return new Set(theme.pool(session.opts).map((it) => it.id));
      case 'area':
      case 'point': return undefined;
      default: return assertNever(theme.layer);
    }
  }, [theme, session.opts]);

  useEffect(() => {
    // Une petite zone allumée (Delaware…) serait invisible : on zoome dessus. Un point se voit toujours.
    const box = view.map === 'lit' && theme.layer.kind === 'area' ? map.current?.boxOf(view.itemId) : null;
    if (box && isSmall(box)) map.current?.zoomTo([view.itemId], 200);
    else map.current?.reset();
  }, [index, view, theme]);

  /** Après un mauvais clic, zoom sur la bonne réponse quand elle est difficile à voir. */
  const zoomOnMiss = (rightId: string, pickedId: string) => {
    const handle = map.current;
    const box = handle?.boxOf(rightId);
    if (!handle || !box) return;
    switch (theme.layer.kind) {
      case 'area':
        if (isSmall(box)) handle.zoomTo([rightId, pickedId], 200);
        return;
      case 'point': {
        // Deux villes voisines (Mayence et Wiesbaden…) : on encadre les deux.
        const other = handle.boxOf(pickedId);
        if (other && Math.hypot(other.x - box.x, other.y - box.y) < NEAR_POINTS) handle.zoomTo([rightId, pickedId], 200);
        return;
      }
      case 'line':
        return;
      default:
        return assertNever(theme.layer);
    }
  };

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
      zoomOnMiss(entry.itemId, id);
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
