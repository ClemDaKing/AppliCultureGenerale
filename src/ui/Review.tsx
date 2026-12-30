// Révision : visuel du thème, recherche, fiche et tableau synchronisés.
import { useEffect, useMemo, useRef, useState } from 'react';
import { assertNever } from '../core/assertNever';
import { matchesSearch, reviewFiche, reviewNote, reviewRows } from '../core/review';
import type { ReviewCell, Theme } from '../core/types';
import { Fiche } from './Fiche';
import { Flag } from './Flag';
import { useLanguage } from './i18n/language';
import { ReviewVisual, type Selection } from './renderers';

function Cell({ cell }: { readonly cell: ReviewCell }) {
  switch (cell.style) {
    case 'num':
      return <td className="n">{cell.text}</td>;
    case 'strong':
      return <td><b>{cell.text}</b></td>;
    case 'plain':
      return <td>{cell.text}</td>;
    case 'flag':
      return <td className="f"><Flag code={cell.text} /></td>;
    default:
      return assertNever(cell.style);
  }
}

export function Review({ theme, onHome }: { readonly theme: Theme; readonly onHome: () => void }) {
  const { review: t } = useLanguage().t;
  const rows = useMemo(() => reviewRows(theme), [theme]);
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<Selection | null>(null);
  const body = useRef<HTMLTableSectionElement>(null);

  const select = (id: string, fromMap: boolean) => {
    setSelection({ id, fromMap });
    if (fromMap) setQuery('');
  };

  useEffect(() => {
    if (!selection?.fromMap) return;
    body.current?.querySelector(`tr[data-id="${selection.id}"]`)?.scrollIntoView({ block: 'nearest' });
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
          <div className="info">
            {fiche ? (
              <>
                <Fiche fiche={fiche} />
                {note && <p className="muted" style={{ margin: '6px 0 0' }}>{note}</p>}
              </>
            ) : (
              <span className="muted">{review.hint}</span>
            )}
          </div>
          <div className="tablebox">
            <table>
              <thead><tr>{review.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody ref={body}>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    data-id={r.id}
                    className={selection?.id === r.id ? 'sel' : undefined}
                    hidden={!matchesSearch(r, query, theme.locale)}
                    onClick={() => select(r.id, false)}
                  >
                    {r.cells.map((c, i) => <Cell key={i} cell={c} />)}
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
