// Navigation entre Accueil, Quiz, Fin, Révision, Compte et Classements.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnswerResult } from '../core/question';
import { DEFAULT_OPTIONS } from '../core/options';
import { mathRng } from '../core/random';
import { loadSection, saveBestIfBetter, saveSection } from '../core/records';
import { registry } from '../core/registry';
import { answer, isFinished, next, replayErrors, startSession, type SessionState } from '../core/session';
import type { Mode } from '../core/types';
import { AccountBar } from './account/AccountBar';
import { AccountScreen } from './account/AccountScreen';
import { AllBoards } from './boards/AllBoards';
import { BoardScreen } from './boards/BoardScreen';
import { Privacy } from './account/Privacy';
import { End } from './End';
import { useScreenHistory } from './hooks/useScreenHistory';
import { Home } from './home/Home';
import { Hub } from './home/Hub';
import { Quiz } from './quiz/Quiz';
import { useAccount } from './online/useAccount';
import { useRankedGame } from './online/useRankedGame';
import { RankedNote } from './RankedNote';
import { Review } from './Review';
import { browserStorage } from './storage';

type Screen =
  | { readonly view: 'home' }
  | { readonly view: 'theme' }
  | { readonly view: 'quiz' | 'end'; readonly game: number; readonly mode: Mode; readonly session: SessionState }
  | { readonly view: 'rev' }
  | { readonly view: 'account' }
  | { readonly view: 'board'; readonly themeId: string; readonly mode: Mode }
  | { readonly view: 'boards' }
  | { readonly view: 'privacy'; readonly from: 'home' | 'account' };

const themeIds = registry.list().map((t) => t.id);
const HOME: Screen = { view: 'home' };

export function App() {
  const [themeId, setThemeId] = useState(() => loadSection(browserStorage, themeIds) ?? '');
  const [opts, setOpts] = useState(DEFAULT_OPTIONS);
  const { screen, setScreen, open, back, home: goHome } = useScreenHistory(HOME);
  const theme = registry.get(themeId);
  /** Numéro de partie : chaque partie (nouvelle, rejouée) repart d'un écran neuf. */
  const games = useRef(0);
  const { state: account, connect } = useAccount();
  const ranked = useRankedGame(account);

  useEffect(() => {
    document.title = screen.view === 'home' ? 'Table d’écolier' : theme.title;
  }, [theme.title, screen.view]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.view, screen.view === 'quiz' || screen.view === 'end' ? screen.game : 0]);

  const play = (mode: Mode, session: SessionState) => {
    games.current += 1;
    ranked.begin(games.current, registry.get(session.themeId), mode, session);
    const quiz: Screen = { view: 'quiz', game: games.current, mode, session };
    // Depuis la page du thème, la partie s'ouvre par-dessus (« retour » y ramène) ; sinon elle remplace l'écran.
    if (screen.view === 'theme') open(quiz);
    else setScreen(quiz);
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
    void ranked.finish(screen.game, session.score);
    setScreen({ ...screen, view: 'end', session });
  };

  const onTab = (id: string) => {
    setThemeId(id);
    saveSection(browserStorage, id);
  };

  return (
    <div className="wrap">
      {screen.view === 'home' && <AccountBar state={account} onOpen={() => open({ view: 'account' })} onBoards={() => open({ view: 'boards' })} />}
      {screen.view === 'home' && (
        <Hub
          registry={registry}
          lastId={loadSection(browserStorage, themeIds) ?? ''}
          onTheme={(t) => {
            onTab(t.id);
            open({ view: 'theme' });
          }}
        />
      )}
      {screen.view === 'theme' && (
        <Home
          theme={theme}
          opts={opts}
          storage={browserStorage}
          onOpts={setOpts}
          onThemes={back}
          onStart={(t, mode) => play(mode, startSession(t, mode, opts, mathRng))}
          onReview={() => open({ view: 'rev' })}
          onBoard={(t, mode) => open({ view: 'board', themeId: t.id, mode })}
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
          onQuit={back}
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
          ranked={
            <RankedNote
              result={ranked.result}
              onAccount={() => open({ view: 'account' })}
              onBoard={() => open({ view: 'board', themeId: screen.session.themeId, mode: screen.mode })}
            />
          }
        />
      )}
      {screen.view === 'board' && (
        <BoardScreen
          key={screen.mode.id}
          theme={registry.get(screen.themeId)}
          mode={screen.mode}
          opts={opts}
          signedIn={account.status === 'in' && account.account.pseudo !== null}
          onPlay={() => play(screen.mode, startSession(registry.get(screen.themeId), screen.mode, opts, mathRng))}
          onAccount={() => open({ view: 'account' })}
          onHome={goHome}
        />
      )}
      {screen.view === 'boards' && (
        <AllBoards
          registry={registry}
          uid={account.status === 'in' ? account.account.uid : null}
          onBoard={(t, mode) => open({ view: 'board', themeId: t.id, mode })}
          onHome={goHome}
        />
      )}
      {screen.view === 'rev' && <Review key={theme.id} theme={theme} onHome={back} />}
      {screen.view === 'account' && (
        <AccountScreen state={account} connect={connect} onPrivacy={() => open({ view: 'privacy', from: 'account' })} onHome={goHome} />
      )}
      {screen.view === 'privacy' && <Privacy onBack={back} />}
    </div>
  );
}
