// Page d'un thème : titre, réglages repliés (avec leur résumé), jeux et révision.
import { loadBest, type StorageAdapter } from '../../core/records';
import { settingsSummary } from '../../core/settingsSummary';
import type { GameOptions, Mode, Theme } from '../../core/types';
import { ModeCard, ReviewCard } from './ModeCard';
import { Settings } from './Settings';

interface Props {
  readonly theme: Theme;
  readonly opts: GameOptions;
  readonly storage: StorageAdapter;
  readonly onOpts: (opts: GameOptions) => void;
  /** Le thème est celui de la carte cliquée, pas l'onglet courant au moment du clic. */
  readonly onStart: (theme: Theme, mode: Mode) => void;
  readonly onReview: () => void;
  readonly onBoard: (theme: Theme, mode: Mode) => void;
  readonly onThemes: () => void;
}

export function Home({ theme, opts, storage, onOpts, onStart, onReview, onBoard, onThemes }: Props) {
  return (
    <section id="home">
      <button type="button" className="btn back" onClick={onThemes}>← Thèmes</button>
      <div className="hero">
        <h1>{theme.title}</h1>
        <p id="intro">{theme.intro}</p>
      </div>
      <details className="setdetails">
        <summary>
          <span className="label">Réglages</span>
          <span className="setsum">{settingsSummary(theme, opts)}</span>
        </summary>
        <Settings theme={theme} opts={opts} onChange={onOpts} />
      </details>
      <div className="modes" id="modes">
        {theme.modes.map((m) => (
          <ModeCard key={m.id} theme={theme} mode={m} best={loadBest(storage, m.id)} onStart={() => onStart(theme, m)} onBoard={() => onBoard(theme, m)} />
        ))}
        <ReviewCard theme={theme} onOpen={onReview} />
      </div>
    </section>
  );
}
