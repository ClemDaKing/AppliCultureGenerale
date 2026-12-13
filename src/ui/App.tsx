// Navigation entre Accueil, Quiz, Fin et Révision.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnswerResult } from '../core/question';
import { mathRng } from '../core/random';
import { loadSection, saveBestIfBetter, saveSection } from '../core/records';
import { registry } from '../core/registry';
import { answer, isFinished, next, replayErrors, startSession, type SessionState } from '../core/session';
import type { GameOptions, Mode } from '../core/types';
import { End } from './End';
import { Home } from './home/Home';
import { Quiz } from './quiz/Quiz';
import { Review } from './Review';
import { browserStorage } from './storage';

type Screen =
  | { readonly view: 'home' }
  | { readonly view: 'quiz' | 'end'; readonly game: number; readonly mode: Mode; readonly session: SessionState }
  | { readonly view: 'rev' };

const DEFAULT_OPTS: GameOptions = { count: 10, style: 'qcm', dom: true, grands: false, continent: 'all', elements: 20 };
const themeIds = registry.list().map((t) => t.id);

export function App() {
  const [themeId, setThemeId] = useState(() => loadSection(browserStorage, themeIds) ?? '');
  const [opts, setOpts] = useState(DEFAULT_OPTS);
  const [screen, setScreen] = useState<Screen>({ view: 'home' });
  const theme = registry.get(themeId);
  /** Numéro de partie : chaque partie (nouvelle, rejouée) repart d'un écran neuf. */
  const games = useRef(0);

  useEffect(() => {
    document.title = theme.title;
  }, [theme.title]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.view, screen.view === 'home' || screen.view === 'rev' ? 0 : screen.game]);

  const goHome = () => setScreen({ view: 'home' });
  const play = (mode: Mode, session: SessionState) => {
    games.current += 1;
    setScreen({ view: 'quiz', game: games.current, mode, session });
  };

  const onAnswer = useCallback((result: AnswerResult) => {
    setScreen((s) => (s.view === 'quiz' ? { ...s, session: answer(s.session, result, mathRng) } : s));
  }, []);

  const onNext = () => {
    if (screen.view !== 'quiz') return;
    const session = next(screen.session);
    if (!isFinished(session)) {
      setScreen({ ...screen, session });
      return;
    }
    if (!session.replay) saveBestIfBetter(browserStorage, session.modeId, session.score, session.queue.length);
    setScreen({ ...screen, view: 'end', session });
  };

  const onTab = (id: string) => {
    setThemeId(id);
    saveSection(browserStorage, id);
  };

  return (
    <div className="wrap">
      {screen.view === 'home' && (
        <Home
          registry={registry}
          theme={theme}
          opts={opts}
          storage={browserStorage}
          onTab={onTab}
          onOpts={setOpts}
          onStart={(t, mode) => play(mode, startSession(t, mode, opts, mathRng))}
          onReview={() => setScreen({ view: 'rev' })}
        />
      )}
      {screen.view === 'quiz' && (
        <Quiz
          key={screen.game}
          theme={registry.get(screen.session.themeId)}
          mode={screen.mode}
          session={screen.session}
          onAnswer={onAnswer}
          onNext={onNext}
          onQuit={goHome}
        />
      )}
      {screen.view === 'end' && (
        <End
          theme={registry.get(screen.session.themeId)}
          mode={screen.mode}
          session={screen.session}
          onReplayErrors={() => play(screen.mode, replayErrors(registry.get(screen.session.themeId), screen.mode, screen.session, mathRng))}
          onAgain={() => play(screen.mode, startSession(registry.get(screen.session.themeId), screen.mode, screen.session.opts, mathRng))}
          onHome={goHome}
        />
      )}
      {screen.view === 'rev' && <Review key={theme.id} theme={theme} onHome={goHome} />}
    </div>
  );
}
