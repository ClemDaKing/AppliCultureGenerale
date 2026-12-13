// Accueil : onglets et modes construits à partir du registre.
import { loadBest, type StorageAdapter } from '../../core/records';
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
}

export function Home({ registry, theme, opts, storage, onTab, onOpts, onStart, onReview }: Props) {
  return (
    <section id="home">
      <div className="hero">
        <h1>Géographie de France</h1>
        <p id="intro">{theme.intro}</p>
      </div>
      <div className="tabs" role="tablist">
        {registry.list().map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={t.id === theme.id} onClick={() => onTab(t.id)}>
            {t.tab}
          </button>
        ))}
      </div>
      <Settings theme={theme} opts={opts} onChange={onOpts} />
      <div className="modes" id="modes">
        {theme.modes.map((m) => (
          <ModeCard key={m.id} theme={theme} mode={m} best={loadBest(storage, m.id)} onStart={() => onStart(theme, m)} />
        ))}
        <ReviewCard theme={theme} onOpen={onReview} />
      </div>
    </section>
  );
}
