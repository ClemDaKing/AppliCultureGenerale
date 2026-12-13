// Frise chronologique : un bloc par item, placé et dimensionné selon sa période.
import { useRef } from 'react';
import { position } from '../../../core/chrono';
import type { ChronologyTimelineTheme, PresidentItem } from '../../../core/types';
import type { Marks } from '../marks';

interface Props {
  readonly theme: ChronologyTimelineTheme;
  readonly marks: Marks;
  /** Blocs cliquables. */
  readonly live: boolean;
  /** Frise muette : sans noms. */
  readonly blank?: boolean;
  readonly onPick?: (id: string) => void;
  /** Texte affiché sous la frise au survol (souris). */
  readonly hoverLabel?: (it: PresidentItem) => string;
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;

export function Frise({ theme, marks, live, blank, onPick, hoverLabel }: Props) {
  const note = useRef<HTMLDivElement>(null);
  const hover = (it: PresidentItem | null) => {
    if (hoverLabel && note.current) note.current.textContent = it ? hoverLabel(it) : '';
  };
  const cls = ['frise', live ? 'live' : '', blank ? 'blank' : ''].filter(Boolean).join(' ');
  return (
    <div className="friwrap">
      <div className={cls} role="group" aria-label={theme.title} onPointerLeave={() => hover(null)}>
        <div className="track">
          {theme.items.map((it, k) => {
            const s = theme.spanOf(it);
            const left = position(s.start, theme.range);
            const mark = marks.get(it.id);
            const c = ['bar', k % 2 ? 'even' : 'odd', s.ongoing ? 'ongoing' : '', mark ?? ''].filter(Boolean).join(' ');
            return (
              <button
                key={it.id}
                type="button"
                className={c}
                style={{ left: pct(left), width: pct(position(s.end, theme.range) - left) }}
                data-id={it.id}
                disabled={!live}
                aria-label={blank ? `Période ${k + 1}` : hoverLabel?.(it) ?? theme.barLabel(it)}
                onClick={() => onPick?.(it.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && hover(it)}
              >
                <span>{theme.barLabel(it)}</span>
              </button>
            );
          })}
        </div>
        <div className="axis" aria-hidden="true">
          {theme.ticks.map((y) => (
            <span key={y} style={{ left: pct(position(y, theme.range)) }}>{y}</span>
          ))}
        </div>
      </div>
      <div className="ptnote" ref={note} />
    </div>
  );
}
