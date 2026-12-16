// Tableau d'un classement : rang, pseudo, score et durée ; ma ligne est mise en avant.
import { Fragment } from 'react';
import { formatDuration } from '../../core/online/leaderboard';
import type { StandingRow } from '../../core/online/standings';

export function BoardTable({ rows, empty }: { readonly rows: readonly StandingRow[]; readonly empty?: string }) {
  if (rows.length === 0) {
    return <p className="muted">{empty ?? 'Personne n’a encore de résultat dans ce classement. À vous de jouer !'}</p>;
  }
  return (
    <ol className="standings">
      {rows.map((r) => (
        <Fragment key={r.entry.uid}>
          {r.detached && <li className="gap" aria-hidden="true">…</li>}
          <li className={r.mine ? 'me' : undefined}>
            <span className="pos">{r.rank}</span>
            <span className="who"><span className="name">{r.entry.pseudo}</span>{r.mine && <small>(vous)</small>}</span>
            <span className="pts">{`${r.entry.score} / ${r.entry.n}`}</span>
            <span className="time">{formatDuration(r.entry.ms)}</span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
