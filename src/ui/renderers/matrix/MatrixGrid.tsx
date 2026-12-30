// Grille structurée (tableau périodique) : une case par item, placée par le thème.
import { useRef } from 'react';
import type { ElementItem, StructuredMatrixTheme } from '../../../core/types';
import { useCenterItem, useScrollEdges } from '../../hooks/useScrollBox';
import { useLanguage } from '../../i18n/language';
import { focusOf, type Marks } from '../marks';

interface Props {
  readonly theme: StructuredMatrixTheme;
  readonly marks: Marks;
  /** Cases cliquables. */
  readonly live: boolean;
  /** Tableau muet : ni symbole ni numéro. */
  readonly blank?: boolean;
  /** Items retenus (les autres sont estompés et inactifs) ; absent : tous. */
  readonly active?: ReadonlySet<string>;
  readonly onPick?: (id: string) => void;
  /** Texte affiché sous la grille au survol (souris). */
  readonly hoverLabel?: (it: ElementItem) => string;
}

export function MatrixGrid({ theme, marks, live, blank, active, onPick, hoverLabel }: Props) {
  const { map: t } = useLanguage().t;
  const note = useRef<HTMLDivElement>(null);
  /** Sur téléphone, le tableau dépasse l'écran : il se recentre sur la case à montrer. */
  const scroller = useRef<HTMLDivElement>(null);
  useCenterItem(scroller, focusOf(marks));
  useScrollEdges(scroller);
  const hover = (it: ElementItem | null) => {
    if (hoverLabel && note.current) note.current.textContent = it ? hoverLabel(it) : '';
  };
  const cls = ['pt', live ? 'live' : '', blank ? 'blank' : ''].filter(Boolean).join(' ');
  return (
    <div className="ptwrap" ref={scroller}>
      <div className={cls} role="group" aria-label={theme.title} onPointerLeave={() => hover(null)}>
        {theme.items.map((it) => {
          const { row, col } = theme.cellOf(it);
          const on = !active || active.has(it.id);
          const mark = marks.get(it.id);
          const c = ['elt', `fam-${it.famille}`, on ? '' : 'out', mark ?? ''].filter(Boolean).join(' ');
          return (
            <button
              key={it.id}
              type="button"
              className={c}
              style={{ gridRow: row, gridColumn: col }}
              data-id={it.id}
              disabled={!live || !on}
              aria-label={blank ? t.cell(row, col) : `${it.z} ${it.nom}`}
              onClick={() => onPick?.(it.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && hover(it)}
            >
              <small>{it.z}</small>
              <b>{theme.cellLabel(it)}</b>
            </button>
          );
        })}
        {theme.markers.map((m) => (
          <span key={m.label} className="elt marker" style={{ gridRow: m.row, gridColumn: m.col }}>{m.label}</span>
        ))}
      </div>
      <div className="ptnote" ref={note} />
    </div>
  );
}
