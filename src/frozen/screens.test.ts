// Filet de sécurité du passage au multilingue : textes français de chaque écran, y compris ceux lus par les lecteurs d'écran.
// Rendu côté serveur : les effets (réseau, cartes chargées à la demande) ne s'exécutent pas.
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { boardsOf } from '../core/online/formats';
import { evaluateClick, evaluateTyped } from '../core/question';
import { isEligible, kindOf } from '../core/queue';
import { seededRng } from '../core/random';
import { memoryStorage } from '../core/records';
import { registry } from '../core/registry';
import { answer, startSession, type SessionState } from '../core/session';
import type { AnswerStyle, Mode, Theme } from '../core/types';
import { questionKey, questionsOf } from '../core/mastery';
import { reviewMode } from '../core/reviewGame';
import type { RecordResult } from '../core/records';
import { AccountBar } from '../ui/account/AccountBar';
import { AccountDeletion } from '../ui/account/AccountDeletion';
import { AccountPage } from '../ui/account/AccountPage';
import { AccountScreen } from '../ui/account/AccountScreen';
import { Privacy } from '../ui/account/Privacy';
import { AllBoards } from '../ui/boards/AllBoards';
import { BoardScreen } from '../ui/boards/BoardScreen';
import { BoardTable } from '../ui/boards/BoardTable';
import { End } from '../ui/End';
import { Home } from '../ui/home/Home';
import { Hub } from '../ui/home/Hub';
import { ResumeButton } from '../ui/home/ResumeButton';
import { MasteryBar } from '../ui/home/MasteryBar';
import { RecordNote } from '../ui/RecordNote';
import type { RankedResult } from '../ui/online/useRankedGame';
import { Quiz } from '../ui/quiz/Quiz';
import { RankedNote } from '../ui/RankedNote';
import { Review } from '../ui/Review';
import { ALL_OPTIONS, visibleTexts } from './dump';

const no = () => undefined;
const show = (title: string, el: ReactElement) => `=== ${title}\n${visibleTexts(renderToStaticMarkup(el))}\n`;

/** Le hasard de l'interface (choix des QCM, fiches d'exemple) devient reproductible. */
beforeEach(() => {
  vi.spyOn(Math, 'random').mockImplementation(seededRng(11));
});
afterEach(() => {
  vi.restoreAllMocks();
});

/** Première question d'un type : sans réponse, puis avec une réponse fausse. */
function quizTexts(theme: Theme, mode: Mode, kindId: string, style: AnswerStyle): string {
  const items = theme.items.filter((x) => isEligible(kindOf(theme, kindId), x));
  const [first, other] = items;
  if (!first || !other) throw new Error(`Pas assez d'items pour ${kindId}`);
  const entry = { itemId: first.id, kindId };
  const start = startSession(theme, mode, { ...ALL_OPTIONS, style }, seededRng(1), [entry, entry]);
  const screen = (session: SessionState) => h(Quiz, { theme, mode, session, onAnswer: no, onNext: no, onQuit: no });
  const wrong = kindOf(theme, kindId).answer.kind === 'text' ? evaluateTyped(theme, entry, 'zzz') : evaluateClick(theme, entry, other.id);
  const after = answer(start, wrong ?? { ok: true, given: '', note: null }, seededRng(1));
  return show(`${kindId} ${style}`, screen(start)) + show(`${kindId} ${style}, après réponse`, screen(after));
}

function themeScreens(theme: Theme): string {
  const mode = theme.modes[0];
  if (!mode) throw new Error(`Thème sans mode : ${theme.id}`);
  const opts = ALL_OPTIONS;
  const lost = answer(startSession(theme, mode, opts, seededRng(2)), { ok: false, given: 'zzz', note: null }, seededRng(2));
  const storage = memoryStorage({ [`dep:best:${mode.id}`]: '{"score":7,"n":10}' });
  return [
    show('accueil du thème', h(Home, { theme, opts, storage, onOpts: no, onStart: no, onReview: no, onReviewGame: no, onBoard: no, onThemes: no })),
    show('fin de partie', h(End, { theme, mode, session: lost, onReplayErrors: no, onAgain: no, onHome: no })),
    show('classement', h(BoardScreen, { theme, mode, opts, signedIn: false, onPlay: no, onAccount: no, onHome: no })),
    // Le tableau de révision est déjà figé ligne par ligne dans fr/themes : on garde ici le début de l'écran.
    show('révision', h(Review, { theme, onHome: no })).split('\n').slice(0, 60).join('\n') + '\n',
    ...theme.modes.filter((m) => m.kinds.length === 1).flatMap((m) =>
      m.kinds.flatMap((k) => (['qcm', 'type'] as const).map((style) => quizTexts(theme, m, k, style)))),
  ].join('\n');
}

/** Partie à reprendre : en cours, puis avec toutes les réponses données. */
function resumeButtons(): string {
  const theme = registry.get('dep');
  const mode = theme.modes[0];
  if (!mode) throw new Error('Thème sans mode');
  const session = { ...startSession(theme, mode, ALL_OPTIONS, seededRng(1)), index: 6 };
  const ended = { ...session, index: session.queue.length, replay: true };
  const review = { theme, mode: reviewMode(theme), session: { ...session, modeId: 'revoir', replay: true } };
  const saved = [...[session, ended].map((s) => ({ theme, mode, session: s })), review];
  return saved.map((s) => show('partie à reprendre', h(ResumeButton, { saved: s, onResume: no }))).join('\n');
}

/** Questions acquises : thème commencé, une ou plusieurs à confirmer, terminé ; puis l'avancement sur l'accueil. */
function masteryBars(): string {
  const total = 500;
  const bars = [{ known: 0, review: 3, later: 0 }, { known: 3, review: 1, later: 1 }, { known: 120, review: 0, later: 12 }, { known: total, review: 0, later: 0 }];
  const riv = Object.fromEntries(questionsOf(registry.get('riv')).map((q) => [questionKey(q), [2, 1]]));
  const storage = memoryStorage({ 'ecolier:acquis:dep': '{"nom2pref:30":[2,1]}', 'ecolier:acquis:riv': JSON.stringify(riv) });
  return [
    ...bars.map((p) => show('questions acquises', h(MasteryBar, { progress: { ...p, total, percent: 0 }, onReview: no }))),
    show('accueil, thèmes commencés', h(Hub, { registry, lastId: 'riv', storage, onTheme: no })).split('\n').slice(0, 12).join('\n') + '\n',
  ].join('\n');
}

/** Record en fin de partie : premier, battu, conservé, puis rien pour un score nul. */
function recordNotes(): string {
  const best = { score: 18, n: 20 };
  const results: readonly RecordResult[] = [
    { kind: 'first', best }, { kind: 'beaten', best, previous: { score: 7, n: 10 } }, { kind: 'kept', best },
    { kind: 'first', best: { score: 0, n: 10 } },
  ];
  return results.map((result) => show('record', h(RecordNote, { result }))).join('\n');
}

/** Série de bonnes réponses, faute d'orthographe tolérée et dernière question. */
function specialAnswers(): string {
  const theme = registry.get('culture');
  const mode = theme.modes[0];
  if (!mode) throw new Error('Thème sans mode');
  const entry = { itemId: 'fr', kindId: 'capitale' };
  const start = { ...startSession(theme, mode, { ...ALL_OPTIONS, style: 'type' }, seededRng(1), [entry]), streak: 3, score: 3 };
  const almost = evaluateTyped(theme, entry, 'Pariss');
  if (almost?.note?.kind !== 'spelling') throw new Error('Faute d’orthographe attendue');
  const session = answer(start, almost, seededRng(1));
  return show('série, orthographe, dernière question', h(Quiz, { theme, mode, session, onAnswer: no, onNext: no, onQuit: no }));
}

function commonScreens(): string {
  const account = { uid: 'moi', email: 'test@example.org', pseudo: 'Jean' };
  const entry = { uid: 'moi', pseudo: 'Jean', score: 9, n: 10, ms: 42_500, at: 1 };
  const theme = registry.list()[0];
  const board = theme?.modes[0] && boardsOf(theme, theme.modes[0])[0];
  if (!board) throw new Error('Aucun classement');
  const placement = { entry, rank: 1 };
  const results: readonly RankedResult[] = [
    { kind: 'invite' }, { kind: 'sending' },
    { kind: 'sent', board, improved: true, placement }, { kind: 'sent', board, improved: false, placement: { entry, rank: 2 } },
  ];
  const links = { connect: no, onPrivacy: no, onHome: no };
  return [
    show('accueil', h(Hub, { registry, lastId: 'riv', storage: memoryStorage(), onTheme: no })),
    ...([{ status: 'out' }, { status: 'unknown' }, { status: 'in', account }] as const).map((state) =>
      show(`compte ${state.status}`, h(AccountBar, { state, onOpen: no, onBoards: no })) + show('écran compte', h(AccountScreen, { state, ...links }))),
    show('premier pseudo', h(AccountScreen, { state: { status: 'in', account: { ...account, pseudo: null } }, ...links })),
    show('page du compte', h(AccountPage, { account })),
    specialAnswers(),
    resumeButtons(),
    recordNotes(),
    masteryBars(),
    show('confidentialité', h(Privacy, { onBack: no })),
    show('suppression du compte', h(AccountDeletion, { onAccount: no, onBack: no })),
    show('tous les classements', h(AllBoards, { registry, uid: 'moi', onBoard: no, onHome: no })),
    show('tableau vide', h(BoardTable, { rows: [] })),
    show('tableau', h(BoardTable, { rows: [{ rank: 1, entry, mine: true, detached: false }] })),
    ...results.map((result) => show(`fin classée : ${result.kind}`, h(RankedNote, { result, onAccount: no, onBoard: no }))),
  ].join('\n');
}

describe('écrans français figés', () => {
  it.each(registry.list().map((t) => [t.id, t] as const))('thème %s', async (id, theme) => {
    await expect(themeScreens(theme)).toMatchFileSnapshot(`./fr/screens/${id}.txt`);
  });

  it('écrans communs', async () => {
    await expect(commonScreens()).toMatchFileSnapshot('./fr/screens/_communs.txt');
  });
});
