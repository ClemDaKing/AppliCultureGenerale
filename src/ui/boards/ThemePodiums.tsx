// Podiums des jeux d'un thème, sur la page de tous les classements.
import { boardLabel } from '../../core/online/formats';
import type { Mode, Theme } from '../../core/types';
import { BoardTable } from './BoardTable';
import { usePodiums } from './usePodiums';

interface Props {
  readonly theme: Theme;
  /** Joueur connecté : sa ligne est mise en avant. */
  readonly uid: string | null;
  readonly onBoard: (theme: Theme, mode: Mode) => void;
}

export function ThemePodiums({ theme, uid, onBoard }: Props) {
  const { ref, podiums } = usePodiums(theme);
  return (
    <section className="podiums" ref={ref}>
      <h2>{theme.tab}</h2>
      <div className="podgrid">
        {podiums.map(({ mode, board, state }) => (
          <div className="card podium" key={mode.id}>
            <div className="podhead">
              <div>
                <h3>{mode.title}</h3>
                <span className="muted small">{boardLabel(board)}</span>
              </div>
              <button type="button" className="linkbtn small" onClick={() => onBoard(theme, mode)}>Voir tout</button>
            </div>
            {state.kind === 'loading' && <p className="muted small" role="status">Chargement…</p>}
            {state.kind === 'failed' && <p className="alert small">{state.message}</p>}
            {state.kind === 'ready' && (
              <BoardTable rows={state.rows.map((r) => ({ ...r, mine: r.entry.uid === uid }))} empty="Pas encore de résultat." />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
