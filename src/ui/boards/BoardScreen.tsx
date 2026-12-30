// Écran des classements d'un mode : un onglet par format (et par façon de répondre), puis le tableau.
import { Fragment, useState } from 'react';
import { boardsOf, formatLabel, preferredBoard, type Board } from '../../core/online/formats';
import type { GameOptions, Mode, Theme } from '../../core/types';
import { Rich } from '../i18n/Rich';
import { useLanguage } from '../i18n/language';
import { boardError } from './boardError';
import { BoardTable } from './BoardTable';
import { useBoard } from './useBoard';

interface Props {
  readonly theme: Theme;
  readonly mode: Mode;
  readonly opts: GameOptions;
  readonly signedIn: boolean;
  readonly onPlay: () => void;
  readonly onAccount: () => void;
  readonly onHome: () => void;
}

export function BoardScreen({ theme, mode, opts, signedIn, onPlay, onAccount, onHome }: Props) {
  const language = useLanguage();
  const { engine, t: { online: { home, loading, boards: t } } } = language;
  const boards = boardsOf(theme, mode);
  const [board, setBoard] = useState<Board | undefined>(() => preferredBoard(theme, mode, opts) ?? undefined);
  const state = useBoard(board?.id ?? '', signedIn);
  const formats = boards.filter((b) => b.style === board?.style);
  const styles = boards.filter((b) => b.format === board?.format && b.style !== null);

  return (
    <section className="account boards">
      <button type="button" className="btn back" onClick={onHome}>{home}</button>
      <div>
        <span className="label">{`${theme.title} · ${mode.title}`}</span>
        <h1>{t.title}</h1>
      </div>
      {formats.length > 1 && (
        <Choice name="format" label={t.count} boards={formats} current={board} text={(b) => (b.format === 'all' ? formatLabel(b, engine) : b.format)} onPick={setBoard} />
      )}
      {styles.length > 1 && (
        <Choice name="style" label={t.style} boards={styles} current={board} text={(b) => (b.style === null ? '' : t.styles[b.style])} onPick={setBoard} />
      )}
      <div className="card">
        {state.kind === 'loading' && <p className="muted" role="status">{loading}</p>}
        {state.kind === 'failed' && <p className="alert" role="status">{boardError(state.error, language)}</p>}
        {state.kind === 'ready' && <BoardTable rows={state.rows} />}
      </div>
      <p className="small muted">
        {t.rules}
        {!signedIn && (
          <>
            {' '}
            <Rich text={t.join} link={(label) => <button type="button" className="linkbtn" onClick={onAccount}>{label}</button>} />
          </>
        )}
      </p>
      <div className="row">
        <button type="button" className="btn primary" onClick={onPlay}>{t.play}</button>
      </div>
    </section>
  );
}

/** Un sélecteur dans le style des réglages de l'accueil : chaque option mène à un classement. */
function Choice({ name, label, boards, current, text, onPick }: {
  readonly name: string;
  readonly label: string;
  readonly boards: readonly Board[];
  readonly current: Board | undefined;
  readonly text: (b: Board) => string;
  readonly onPick: (b: Board) => void;
}) {
  return (
    <div className="setting">
      <span className="label">{label}</span>
      <div className="seg" role="radiogroup" aria-label={label}>
        {boards.map((b) => (
          <Fragment key={b.id}>
            <input type="radio" name={name} id={`${name}-${b.id}`} checked={b.id === current?.id} onChange={() => onPick(b)} />
            <label htmlFor={`${name}-${b.id}`}>{text(b)}</label>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
