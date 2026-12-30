// Frise chronologique : un bloc par item, placé et dimensionné selon sa période.
// Les longues périodes (plusieurs siècles) donnent une frise plus large que l'écran : elle défile,
// et se recentre d'elle-même sur l'item à montrer (bonne réponse, période allumée, sélection).
import { useRef } from 'react';
import { position } from '../../../core/chrono';
import type { ChronologyTimelineTheme, LeaderItem } from '../../../core/types';
import { useItemNote } from '../../hooks/useItemNote';
import { useCenterItem, useScrollEdges } from '../../hooks/useScrollBox';
import { useLanguage } from '../../i18n/language';
import { focusOf, selectedOf, type Marks } from '../marks';
import { FriseDates } from './FriseDates';

interface Props {
  readonly theme: ChronologyTimelineTheme;
  readonly marks: Marks;
  /** Blocs cliquables. */
  readonly live: boolean;
  /** Frise muette : sans noms. */
  readonly blank?: boolean;
  readonly onPick?: (id: string) => void;
  /** Nom d'un item, écrit sous la frise au survol (souris) et à la sélection. */
  readonly hoverLabel?: (it: LeaderItem) => string;
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
/** Largeur minimale d'une année : au-delà de 70 ans, la frise dépasse 560 px et défile. */
const PX_PER_YEAR = 8;
/** Période trop courte pour être lisible : son bloc, élargi par le CSS, passe au-dessus du suivant. */
const SHORT_YEARS = 1.5;

export function Frise({ theme, marks, live, blank, onPick, hoverLabel }: Props) {
  const { map: t } = useLanguage().t;
  const selected = theme.items.find((it) => it.id === selectedOf(marks));
  const note = useItemNote(selected && hoverLabel ? hoverLabel(selected) : '');
  const scroller = useRef<HTMLDivElement>(null);

  useCenterItem(scroller, focusOf(marks));
  useScrollEdges(scroller);

  const hover = (it: LeaderItem | null) => {
    if (hoverLabel) note.hover(it ? hoverLabel(it) : null);
  };
  const cls = ['frise', live ? 'live' : '', blank ? 'blank' : ''].filter(Boolean).join(' ');
  const minWidth = (theme.range.end - theme.range.start) * PX_PER_YEAR;
  return (
    <div className="friwrap">
      <div className="friscroll" ref={scroller}>
        <div className={cls} role="group" aria-label={theme.title} style={{ minWidth }} onPointerLeave={() => hover(null)}>
          <div className="track">
            {theme.items.map((it, k) => {
              const s = theme.spanOf(it);
              const left = position(s.start, theme.range);
              const mark = marks.get(it.id);
              const short = s.end - s.start < SHORT_YEARS ? 'short' : '';
              const c = ['bar', k % 2 ? 'even' : 'odd', s.ongoing ? 'ongoing' : '', short, mark ?? ''].filter(Boolean).join(' ');
              return (
                <button
                  key={it.id}
                  type="button"
                  className={c}
                  style={{ left: pct(left), width: pct(position(s.end, theme.range) - left) }}
                  data-id={it.id}
                  disabled={!live}
                  aria-label={blank ? t.period(k + 1) : hoverLabel?.(it) ?? theme.barLabel(it)}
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
      </div>
      <FriseDates theme={theme} scroller={scroller} />
      <div className="ptnote" ref={note.ref} />
    </div>
  );
}
