// Révision : visuel du thème, recherche, fiche et tableau synchronisés.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { assertNever } from '../core/assertNever';
import { matchesSearch, reviewFiche, reviewNote, reviewRows } from '../core/review';
import type { ReviewCell, Theme } from '../core/types';
import { Fiche } from './Fiche';
import { Flag } from './Flag';
import { revealIn } from './hooks/useScrollBox';
import { useLanguage } from './i18n/language';
import { ReviewVisual, type Selection } from './renderers';

/** Cellule qui nomme la ligne : la première en toutes lettres (ni drapeau, ni numéro). */
function nameIndex(cells: readonly ReviewCell[]): number {
  return Math.max(0, cells.findIndex((c) => c.style === 'strong' || c.style === 'plain'));
}

/** `wrap` : habille le contenu de la cellule qui nomme la ligne (bouton). */
function Cell({ cell, wrap = (x) => x }: { readonly cell: ReviewCell; readonly wrap?: ((content: ReactNode) => ReactNode) | undefined }) {
  switch (cell.style) {
    case 'num':
      return <td className="n">{wrap(cell.text)}</td>;
    case 'strong':
      return <td>{wrap(<b>{cell.text}</b>)}</td>;
    case 'plain':
      return <td>{wrap(cell.text)}</td>;
    case 'flag':
      return <td className="f">{wrap(<Flag code={cell.text} />)}</td>;
    default:
      return assertNever(cell.style);
  }
}

export function Review({ theme, onHome }: { readonly theme: Theme; readonly onHome: () => void }) {
  const { review: t } = useLanguage().t;
  const rows = useMemo(() => reviewRows(theme), [theme]);
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<Selection | null>(null);
  const table = useRef<HTMLDivElement>(null);

  const select = (id: string, fromMap: boolean) => {
    setSelection({ id, fromMap });
    if (fromMap) setQuery('');
  };

  useEffect(() => {
    if (!selection?.fromMap) return;
    const row = table.current?.querySelector(`tr[data-id="${selection.id}"]`);
    if (table.current && row) revealIn(table.current, row);
  }, [selection]);

  const fiche = selection ? reviewFiche(theme, selection.id) : null;
  const note = selection ? reviewNote(theme, selection.id) : null;
  const { review } = theme;
  return (
    <section id="rev">
      <button className="btn back" onClick={onHome}>{t.back}</button>
      <div className="review">
        <div>
          <ReviewVisual theme={theme} selection={selection} onPick={(id) => select(id, true)} />
        </div>
        <div className="side">
          <h2>{review.title}</h2>
          <input
            type="search"
            aria-label={t.search}
            placeholder={review.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="info" role="status">
            {fiche ? (
              <>
                <Fiche fiche={fiche} />
                {note && <p className="muted" style={{ margin: '6px 0 0' }}>{note}</p>}
              </>
            ) : (
              <span className="muted">{review.hint}</span>
            )}
          </div>
          <div className="tablebox" ref={table}>
            <table>
              <thead><tr>{review.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    data-id={r.id}
                    className={selection?.id === r.id ? 'sel' : undefined}
                    hidden={!matchesSearch(r, query, theme.locale)}
                    onClick={() => select(r.id, false)}
                  >
                    {/* Bouton pour le clavier et les lecteurs d'écran ; son clic remonte à la ligne. */}
                    {r.cells.map((c, i) => (
                      <Cell
                        key={i}
                        cell={c}
                        wrap={i === nameIndex(r.cells) ? (x) => <button type="button" className="rowbtn" aria-pressed={selection?.id === r.id}>{x}</button> : undefined}
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
