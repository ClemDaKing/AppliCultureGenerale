// Frise chronologique : un bloc par item, placé et dimensionné selon sa période.
// Les longues périodes (plusieurs siècles) donnent une frise plus large que l'écran : elle défile,
// et se recentre d'elle-même sur l'item à montrer (bonne réponse, période allumée, sélection).
import { useEffect, useRef } from 'react';
import { position } from '../../../core/chrono';
import type { ChronologyTimelineTheme, LeaderItem } from '../../../core/types';
import { useLanguage } from '../../i18n/language';
import type { Mark, Marks } from '../marks';

interface Props {
  readonly theme: ChronologyTimelineTheme;
  readonly marks: Marks;
  /** Blocs cliquables. */
  readonly live: boolean;
  /** Frise muette : sans noms. */
  readonly blank?: boolean;
  readonly onPick?: (id: string) => void;
  /** Texte affiché sous la frise au survol (souris). */
  readonly hoverLabel?: (it: LeaderItem) => string;
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
/** Largeur minimale d'une année : au-delà de 70 ans, la frise dépasse 560 px et défile. */
const PX_PER_YEAR = 8;
/** Période trop courte pour être lisible : son bloc, élargi par le CSS, passe au-dessus du suivant. */
const SHORT_YEARS = 1.5;
/** Marques à montrer, par priorité. */
const FOCUS: readonly Mark[] = ['hint', 'lit', 'sel'];

function focusOf(marks: Marks): string | undefined {
  for (const m of FOCUS) {
    for (const [id, mark] of marks) if (mark === m) return id;
  }
  return undefined;
}

export function Frise({ theme, marks, live, blank, onPick, hoverLabel }: Props) {
  const { map: t } = useLanguage().t;
  const note = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const focus = focusOf(marks);

  useEffect(() => {
    const box = scroller.current;
    const bar = focus ? box?.querySelector<HTMLElement>(`[data-id="${focus}"]`) : null;
    if (!box || !bar || box.scrollWidth <= box.clientWidth) return;
    const b = bar.getBoundingClientRect();
    const w = box.getBoundingClientRect();
    const left = box.scrollLeft + b.left - w.left + b.width / 2 - box.clientWidth / 2;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }, [focus]);

  const hover = (it: LeaderItem | null) => {
    if (hoverLabel && note.current) note.current.textContent = it ? hoverLabel(it) : '';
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
      <div className="ptnote" ref={note} />
    </div>
  );
}
