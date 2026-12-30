// Tableau d'un classement : rang, pseudo, score et durée ; ma ligne est mise en avant.
import { Fragment } from 'react';
import type { StandingRow } from '../../core/online/standings';
import { useLanguage } from '../i18n/language';

export function BoardTable({ rows, empty }: { readonly rows: readonly StandingRow[]; readonly empty?: string }) {
  const { formats, t: { online: { boards: t } } } = useLanguage();
  if (rows.length === 0) {
    return <p className="muted">{empty ?? t.empty}</p>;
  }
  return (
    <ol className="standings">
      {rows.map((r) => (
        <Fragment key={r.entry.uid}>
          {r.detached && <li className="gap" aria-hidden="true">…</li>}
          <li className={r.mine ? 'me' : undefined}>
            <span className="pos">{r.rank}</span>
            <span className="who"><span className="name">{r.entry.pseudo}</span>{r.mine && <small>{t.you}</small>}</span>
            <span className="pts">{`${r.entry.score} / ${r.entry.n}`}</span>
            <span className="time">{formats.duration(r.entry.ms)}</span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
