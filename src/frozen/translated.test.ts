// Écrans rendus avec une fausse langue qui marque chaque texte : un texte sans marque est resté en français.
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LOCALE_NAMES } from '../core/i18n/load';
import { FR } from '../core/i18n/pack';
import { MARK, pseudoPack } from '../core/i18n/pseudoPack';
import { boardLabel, boardsOf } from '../core/online/formats';
import type { OnlineError } from '../core/online/services';
import { evaluateClick, evaluateTyped } from '../core/question';
import { isEligible, kindOf } from '../core/queue';
import { seededRng } from '../core/random';
import { memoryStorage } from '../core/records';
import { createRegistry } from '../core/registry';
import { answer, startSession } from '../core/session';
import { CHANCELIERS } from '../core/themes/chanceliers';
import { FILMS } from '../core/themes/cinema';
import { COUNTRIES } from '../core/themes/countries';
import { STATES } from '../core/themes/etats';
import { PRESIDENTS_US } from '../core/themes/presidentsUs';
import { ELEMENTS } from '../core/themes/tableau';
import type { Theme } from '../core/types';
import { questionKey, questionsOf } from '../core/mastery';
import { AccountBar } from '../ui/account/AccountBar';
import { AccountDeletion } from '../ui/account/AccountDeletion';
import { AccountPage } from '../ui/account/AccountPage';
import { AccountScreen } from '../ui/account/AccountScreen';
import { Privacy } from '../ui/account/Privacy';
import { AllBoards } from '../ui/boards/AllBoards';
import { BoardScreen } from '../ui/boards/BoardScreen';
import { BoardTable } from '../ui/boards/BoardTable';
import { boardError } from '../ui/boards/boardError';
import { End } from '../ui/End';
import { Home } from '../ui/home/Home';
import { Hub } from '../ui/home/Hub';
import { ResumeButton } from '../ui/home/ResumeButton';
import { MasteryBar } from '../ui/home/MasteryBar';
import { RecordNote } from '../ui/RecordNote';
import { LanguageContext, languageOf } from '../ui/i18n/language';
import { LanguagePicker } from '../ui/i18n/LanguagePicker';
import type { RankedResult } from '../ui/online/useRankedGame';
import { Quiz } from '../ui/quiz/Quiz';
import { RankedNote } from '../ui/RankedNote';
import { Review } from '../ui/Review';
import { ALL_OPTIONS, visibleTexts } from './dump';

const no = () => undefined;
const language = languageOf(pseudoPack);
const registry = createRegistry(pseudoPack);
const html = (el: ReactElement, lang = language) => renderToStaticMarkup(h(LanguageContext, { value: lang }, el));

/** Noms propres, symboles, codes et noms des langues, écrits pareil partout. */
const SAME: ReadonlySet<string> = new Set([
  ...Object.values(LOCALE_NAMES), 'Jean', '←', '→', '·', '●', '✕', '+', '−', '—', 'Z', 'N°', '…',
  ...ELEMENTS.map((e) => e.symbole), ...STATES.map((s) => s.code), ...COUNTRIES.map((c) => c.code),
  ...FILMS.flatMap((f) => [f.auteur, ...(f.acteurs ?? []), (f.acteurs ?? []).join(', ')]),
  ...[...PRESIDENTS_US, ...CHANCELIERS].map((p) => p.nom), ...CHANCELIERS.map((p) => p.court),
]);
/** Sans lettres : nombres, « 3 / 10 », marques du tableau périodique (« 57-71 »). */
const noWords = (s: string) => !/\p{L}{2}/u.test(s);

function leftInFrench(el: ReactElement): string[] {
  return visibleTexts(html(el)).split('\n')
    .map((l) => l.replace(/^\[[^\]]+\] /, '').replaceAll('&nbsp;', ' ').replaceAll('&#x27;', '\'').trim())
    .filter((s) => !s.includes(MARK) && !SAME.has(s) && !noWords(s));
}

function themeScreens(theme: Theme): ReactElement[] {
  const mode = theme.modes[0];
  if (!mode) throw new Error(`Thème sans mode : ${theme.id}`);
  const opts = ALL_OPTIONS;
  const storage = memoryStorage({ [`dep:best:${mode.id}`]: '{"score":7,"n":10}' });
  const lost = answer(startSession(theme, mode, opts, seededRng(2)), { ok: false, given: '1', note: null }, seededRng(2), pseudoPack.engine);
  const quizzes = theme.modes.filter((m) => m.kinds.length === 1).flatMap((m) => (['qcm', 'type'] as const).flatMap((style) => {
    const kindId = m.kinds[0] ?? '';
    const [first, other] = theme.items.filter((x) => isEligible(kindOf(theme, kindId), x));
    if (!first || !other) return [];
    const entry = { itemId: first.id, kindId };
    const start = { ...startSession(theme, m, { ...opts, style }, seededRng(1), [entry, entry]), streak: 3, score: 3 };
    const wrong = kindOf(theme, kindId).answer.kind === 'text' ? evaluateTyped(theme, entry, '1') : evaluateClick(theme, entry, other.id);
    const results = [wrong, { ok: true, given: '', note: { kind: 'spelling' as const, right: '1' } }];
    const sessions = [start, ...results.map((r) => answer(start, r ?? { ok: true, given: '', note: null }, seededRng(1), pseudoPack.engine))];
    return sessions.map((session) => h(Quiz, { theme, mode: m, session, onAnswer: no, onNext: no, onQuit: no }));
  }));
  return [
    h(Home, { theme, opts, storage, onOpts: no, onStart: no, onReview: no, onReviewGame: no, onBoard: no, onThemes: no }),
    h(End, { theme, mode, session: lost, onReplayErrors: no, onAgain: no, onHome: no }),
    h(BoardScreen, { theme, mode, opts, signedIn: false, onPlay: no, onAccount: no, onHome: no }),
    h(Review, { theme, onHome: no }),
    ...quizzes,
  ];
}

const ERRORS: readonly OnlineError[] = ['offline', 'refused', 'unknown'];

function commonScreens(): ReactElement[] {
  const account = { uid: 'moi', email: 'test@example.org', pseudo: 'Jean' };
  const entry = { uid: 'moi', pseudo: 'Jean', score: 9, n: 10, ms: 42_500, at: 1 };
  const theme = registry.get('tableau');
  const board = theme.modes[0] && boardsOf(theme, theme.modes[0])[0];
  if (!board) throw new Error('Aucun classement');
  const placement = { entry, rank: 1 };
  const results: readonly RankedResult[] = [
    { kind: 'invite' }, { kind: 'sending' },
    ...(['review', 'replay', 'resumed', 'settings', 'count'] as const).map((reason) => ({ kind: 'unranked' as const, reason })),
    ...[true, false].map((improved) => ({ kind: 'sent' as const, board, improved, placement })),
    ...ERRORS.flatMap((error) => (['start', 'submit'] as const).map((at) => ({ kind: 'failed' as const, failure: { at, error } }))),
    { kind: 'failed', failure: { at: 'speed' } },
  ];
  const links = { connect: no, onPrivacy: no, onHome: no };
  const mode = theme.modes[0];
  if (!mode) throw new Error('Thème sans mode');
  const session = startSession(theme, mode, ALL_OPTIONS, seededRng(1));
  // Un thème terminé et un thème commencé, pour l'accueil.
  const all = Object.fromEntries(questionsOf(theme).map((q) => [questionKey(q), [2, 1]]));
  const [q] = questionsOf(registry.get('os'));
  const started = memoryStorage({ 'ecolier:acquis:tableau': JSON.stringify(all), 'ecolier:acquis:os': JSON.stringify({ [q ? questionKey(q) : '']: [2, 1] }) });
  const bars = [{ known: 0, review: 3, later: 0 }, { known: 3, review: 1, later: 1 }, { known: 9, review: 0, later: 0 }];
  return [
    ...bars.map((p) => h(MasteryBar, { progress: { ...p, total: 9, percent: 0 }, onReview: no })),
    h(RecordNote, { result: { kind: 'first', best: { score: 8, n: 10 } } }),
    h(RecordNote, { result: { kind: 'beaten', best: { score: 8, n: 10 }, previous: { score: 7, n: 10 } } }),
    h(RecordNote, { result: { kind: 'kept', best: { score: 8, n: 10 } } }),
    ...[0, session.queue.length].map((index) => h(ResumeButton, { saved: { theme, mode, session: { ...session, index } }, onResume: no })),
    h(Hub, { registry, lastId: 'tableau', storage: started, onTheme: no }),
    ...([{ status: 'out' }, { status: 'unknown' }, { status: 'in', account }] as const).flatMap((state) =>
      [h(AccountBar, { state, onOpen: no, onBoards: no }), h(AccountScreen, { state, ...links })]),
    h(AccountScreen, { state: { status: 'in', account: { ...account, pseudo: null } }, ...links }),
    h(AccountPage, { account }),
    h(Privacy, { onBack: no }),
    h(AccountDeletion, { onAccount: no, onBack: no }),
    h(AllBoards, { registry, uid: 'moi', onBoard: no, onHome: no }),
    h(BoardTable, { rows: [] }),
    h(BoardTable, { rows: [{ rank: 1, entry, mine: true, detached: true }] }),
    ...results.map((result) => h(RankedNote, { result, onAccount: no, onBoard: no })),
    ...ERRORS.map((e) => h('p', null, boardError(e, language))),
  ];
}

describe('écrans dans une autre langue : aucun texte français oublié', () => {
  it.each(registry.list().map((t) => [t.id, t] as const))('thème %s', (_id, theme) => {
    expect([...new Set(themeScreens(theme).flatMap(leftInFrench))]).toEqual([]);
  });

  it('écrans communs', () => {
    expect([...new Set(commonScreens().flatMap(leftInFrench))]).toEqual([]);
  });
});

describe('morceaux insérés dans une phrase', () => {
  it('sont traduits eux aussi : nom du classement, erreur, réglages', () => {
    const theme = registry.get('tableau');
    const board = theme.modes[0] && boardsOf(theme, theme.modes[0])[0];
    if (!board) throw new Error('Aucun classement');
    const placement = { entry: { uid: 'moi', pseudo: 'Jean', score: 9, n: 10, ms: 42_500, at: 1 }, rank: 1 };
    const note = (result: RankedResult) => visibleTexts(html(h(RankedNote, { result, onAccount: no, onBoard: no })));
    for (const improved of [true, false]) expect(note({ kind: 'sent', board, improved, placement })).toContain(boardLabel(board, pseudoPack.engine));
    expect(note({ kind: 'sent', board, improved: false, placement })).toContain('42.5 s');
    for (const at of ['start', 'submit'] as const) expect(note({ kind: 'failed', failure: { at, error: 'unknown' } })).toContain(pseudoPack.engine.errors.unknown);
  });
});

describe('choix de la langue sur l’accueil', () => {
  it('est absent quand une seule langue est proposée', () => {
    expect(html(h(LanguagePicker, { offered: ['fr'] }), languageOf(FR))).toBe('');
  });

  it('propose chaque langue par son propre nom, et la langue ouverte par ?lang=', () => {
    const el = h(LanguagePicker, { offered: ['fr', 'de'] });
    expect(visibleTexts(html(el, languageOf(FR)))).toBe('[aria-label] Langue\nFrançais\nDeutsch');
    expect(html(el)).toMatch(/<option value="en"[^>]*selected[^>]*>English/);
  });
});
