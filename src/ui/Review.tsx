// Révision : visuel du thème, recherche, fiche et tableau synchronisés.
import { useEffect, useMemo, useRef, useState } from 'react';
import { assertNever } from '../core/assertNever';
import { ficheOf } from '../core/question';
import { matchesSearch, reviewRows } from '../core/review';
import type { ReviewCell, Theme } from '../core/types';
import { Fiche } from './Fiche';
import { Flag } from './Flag';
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

  const fiche = selection ? ficheOf(theme, selection.id) : null;
  const { review } = theme;
  return (
    <section id="rev">
      <button className="btn back" onClick={onHome}>← Accueil</button>
      <div className="review">
        <div>
          <ReviewVisual theme={theme} selection={selection} onPick={(id) => select(id, true)} />
        </div>
        <div className="side">
          <h2>{review.title}</h2>
          <input
            type="search"
            aria-label="Chercher"
            placeholder={review.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="info">
            {fiche ? (
              <>
                <Fiche fiche={fiche} />
                {fiche.kind === 'dep' && fiche.dom && (
                  <p className="muted" style={{ margin: '6px 0 0' }}>Département d'outre-mer, il n'apparaît pas sur la carte.</p>
                )}
              </>
            ) : (
              <span className="muted">Cliquez sur une ligne ou sur la carte.</span>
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
                    hidden={!matchesSearch(r, query)}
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
