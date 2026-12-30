// Navigation entre Accueil, Quiz, Fin, Révision, Compte et Classements.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AnswerResult } from '../core/question';
import { loadMastery, recordAnswer } from '../core/mastery';
import { DEFAULT_OPTIONS } from '../core/options';
import { mathRng } from '../core/random';
import { loadSection, recordResult, saveSection } from '../core/records';
import { createRegistry } from '../core/registry';
import { REVIEW_ID, reviewMode, startReview, toReview } from '../core/reviewGame';
import { clearGame, loadGame, saveGame } from '../core/savedGame';
import { answer, currentEntry, isFinished, next, replayErrors, startSession, type SessionState } from '../core/session';
import type { GameOptions, Mode, Theme } from '../core/types';
import { AccountBar } from './account/AccountBar';
import { AccountScreen } from './account/AccountScreen';
import { AllBoards } from './boards/AllBoards';
import { BoardScreen } from './boards/BoardScreen';
import { Privacy } from './account/Privacy';
import { End } from './End';
import { useScreenHistory } from './hooks/useScreenHistory';
import { Home } from './home/Home';
import { Hub } from './home/Hub';
import { ResumeButton } from './home/ResumeButton';
import { useLanguage } from './i18n/language';
import { Quiz } from './quiz/Quiz';
import { useAccount } from './online/useAccount';
import { useRankedGame } from './online/useRankedGame';
import { RankedNote } from './RankedNote';
import { Review } from './Review';
import { HOME, type Screen } from './screens';
import { browserStorage } from './storage';
import { today } from './today';

export function App() {
  const { pack, engine, t } = useLanguage();
  const registry = useMemo(() => createRegistry(pack), [pack]);
  // Un thème absent de la langue (départements en anglais) laisse place au premier, sans oublier l'autre.
  const lastId = loadSection(browserStorage, registry.list().map((x) => x.id)) ?? '';
  const [chosenId, setChosenId] = useState(lastId);
  const [opts, setOpts] = useState(DEFAULT_OPTIONS);
  const { screen, setScreen, open, back, home: goHome } = useScreenHistory(HOME);
  const theme = registry.get(registry.has(chosenId) ? chosenId : lastId);
  /** Numéro de partie : chaque partie (nouvelle, rejouée) repart d'un écran neuf. */
  const games = useRef(0);
  const { state: account, connect } = useAccount();
  const ranked = useRankedGame(account);

  useEffect(() => {
    document.title = screen.view === 'home' ? t.siteTitle : theme.title;
  }, [theme.title, screen.view, t]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.view, screen.view === 'quiz' || screen.view === 'end' ? screen.game : 0]);

  // La partie est gardée à chaque réponse : ni ✕, ni « retour », ni la fermeture de l'appli ne la perdent.
  useEffect(() => {
    if (screen.view === 'quiz') saveGame(browserStorage, screen.session);
  }, [screen]);
  const interrupted = screen.view === 'theme' ? loadGame(browserStorage, registry, engine) : null;
  const saved = interrupted?.theme.id === theme.id ? interrupted : null;

  /** Fin d'une partie : plus rien à reprendre, et record à jour. Pas dans un effet : « retour » peut réafficher une ancienne fin. */
  const finish = (s: SessionState) => {
    clearGame(browserStorage);
    return s.replay ? null : recordResult(browserStorage, s.modeId, s.score, s.queue.length);
  };

  const play = (mode: Mode, session: SessionState, resumed = false) => {
    games.current += 1;
    ranked.begin(games.current, registry.get(session.themeId), mode, session, resumed);
    // Une partie reprise peut n'avoir plus que son score à montrer.
    const over = isFinished(session);
    const record = over ? finish(session) : null;
    const quiz: Screen = { view: over ? 'end' : 'quiz', game: games.current, mode, session, record };
    // Depuis la page du thème, la partie s'ouvre par-dessus (« retour » y ramène) ; sinon elle remplace l'écran.
    if (screen.view === 'theme') open(quiz);
    else setScreen(quiz);
  };

  const start = (t: Theme, mode: Mode, o: GameOptions) => play(mode, startSession(t, mode, o, mathRng));
  const review = (t: Theme, o: GameOptions) => {
    const session = startReview(t, loadMastery(browserStorage, t.id), today(), o, mathRng, engine);
    if (session) play(reviewMode(t, engine), session);
  };
  /** Après une partie, la suivante du même jeu ; `null` quand il n'y a plus rien à revoir. */
  const again = (t: Theme, mode: Mode, o: GameOptions) => {
    if (mode.id !== REVIEW_ID) return () => start(t, mode, o);
    return toReview(t, loadMastery(browserStorage, t.id), today(), mathRng).length > 0 ? () => review(t, o) : null;
  };

  const onAnswer = (result: AnswerResult) => {
    if (screen.view !== 'quiz' || screen.session.feedback) return;
    recordAnswer(browserStorage, screen.session.themeId, currentEntry(screen.session), result.ok, today());
    setScreen({ ...screen, session: answer(screen.session, result, mathRng, engine) });
  };

  const onNext = () => {
    if (screen.view !== 'quiz') return;
    const session = next(screen.session);
    if (!isFinished(session)) {
      setScreen({ ...screen, session });
      return;
    }
    const record = finish(session);
    void ranked.finish(screen.game, session.score);
    setScreen({ ...screen, view: 'end', session, record });
  };

  const onTab = (id: string) => {
    setChosenId(id);
    saveSection(browserStorage, id);
  };

  return (
    <div className="wrap">
      {screen.view === 'home' && <AccountBar state={account} onOpen={() => open({ view: 'account' })} onBoards={() => open({ view: 'boards' })} />}
      {screen.view === 'home' && (
        <Hub
          registry={registry}
          lastId={lastId}
          storage={browserStorage}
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
          onStart={(t, mode) => start(t, mode, opts)}
          onReview={() => open({ view: 'rev' })}
          onReviewGame={(t) => review(t, opts)}
          onBoard={(t, mode) => open({ view: 'board', themeId: t.id, mode })}
          resume={saved && <ResumeButton saved={saved} onResume={() => play(saved.mode, saved.session, true)} />}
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
          onAgain={again(registry.get(screen.session.themeId), screen.mode, screen.session.opts)}
          onHome={goHome}
          record={screen.record ?? null}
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
          onPlay={() => start(registry.get(screen.themeId), screen.mode, opts)}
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
