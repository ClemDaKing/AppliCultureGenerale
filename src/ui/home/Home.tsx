// Accueil : catégories, thèmes et modes construits à partir du registre.
import { loadBest, type StorageAdapter } from '../../core/records';
import { Tabs } from './Tabs';
import type { ThemeRegistry } from '../../core/registry';
import type { GameOptions, Mode, Theme } from '../../core/types';
import { ModeCard, ReviewCard } from './ModeCard';
import { Settings } from './Settings';

interface Props {
  readonly registry: ThemeRegistry;
  readonly theme: Theme;
  readonly opts: GameOptions;
  readonly storage: StorageAdapter;
  readonly onTab: (themeId: string) => void;
  readonly onOpts: (opts: GameOptions) => void;
  /** Le thème est celui de la carte cliquée, pas l'onglet courant au moment du clic. */
  readonly onStart: (theme: Theme, mode: Mode) => void;
  readonly onReview: () => void;
  readonly onBoard: (theme: Theme, mode: Mode) => void;
}

export function Home({ registry, theme, opts, storage, onTab, onOpts, onStart, onReview, onBoard }: Props) {
  return (
    <section id="home">
      <div className="hero">
        <h1>{theme.title}</h1>
        <p id="intro">{theme.intro}</p>
      </div>
      <Tabs registry={registry} theme={theme} onTab={onTab} />
      <Settings theme={theme} opts={opts} onChange={onOpts} />
      <div className="modes" id="modes">
        {theme.modes.map((m) => (
          <ModeCard key={m.id} theme={theme} mode={m} best={loadBest(storage, m.id)} onStart={() => onStart(theme, m)} onBoard={() => onBoard(theme, m)} />
        ))}
        <ReviewCard theme={theme} onOpen={onReview} />
      </div>
    </section>
  );
}
