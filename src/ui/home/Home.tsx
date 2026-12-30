// Page d'un thème : titre, réglages repliés (avec leur résumé), jeux et révision.
import type { ReactNode } from 'react';
import { loadMastery, masteryProgress } from '../../core/mastery';
import { loadBest, type StorageAdapter } from '../../core/records';
import { settingsSummary } from '../../core/settingsSummary';
import type { GameOptions, Mode, Theme } from '../../core/types';
import { today } from '../today';
import { useLanguage } from '../i18n/language';
import { MasteryBar } from './MasteryBar';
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
  /** Partie « À revoir ». */
  readonly onReviewGame: (theme: Theme) => void;
  readonly onBoard: (theme: Theme, mode: Mode) => void;
  readonly onThemes: () => void;
  /** Partie interrompue de ce thème (ou rien). */
  readonly resume?: ReactNode;
}

export function Home({ theme, opts, storage, onOpts, onStart, onReview, onReviewGame, onBoard, onThemes, resume }: Props) {
  const { pack, t: { theme: t } } = useLanguage();
  const mastery = masteryProgress(theme, loadMastery(storage, theme.id), today());
  return (
    <section id="home">
      <button type="button" className="btn back" onClick={onThemes}>{t.back}</button>
      <div className="hero">
        <h1>{theme.title}</h1>
        <p id="intro">{theme.intro}</p>
      </div>
      {resume}
      {mastery && <MasteryBar progress={mastery} onReview={() => onReviewGame(theme)} />}
      <details className="setdetails">
        <summary data-edit={t.edit} data-close={t.close}>
          <span className="label">{t.settings}</span>
          <span className="setsum">{settingsSummary(theme, opts, pack)}</span>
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
