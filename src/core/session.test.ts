import { describe, expect, it } from 'vitest';
import { engine } from './i18n/fr/engine';
import type { AnswerResult } from './question';
import { seededRng } from './random';
import { registry } from './registry';
import {
  answer, currentEntry, endMessage, hasNext, isFinished, next, progress, replayErrors, startSession,
  summary, type SessionState,
} from './session';
import type { GameOptions } from './types';

const OPTS: GameOptions = { count: 10, style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const found = registry.findMode('nom2pref');
if (!found) throw new Error('mode absent');
const { theme, mode } = found;

const OK: AnswerResult = { ok: true, given: 'x', note: null };
const KO: AnswerResult = { ok: false, given: 'faux', note: { kind: 'wrote', given: 'faux' } };

/** Répond puis passe à la question suivante. */
function play(s: SessionState, r: AnswerResult): SessionState {
  return next(answer(s, r, seededRng(0)));
}

describe('session', () => {
  it('démarre une partie de 10 questions', () => {
    const s = startSession(theme, mode, OPTS, seededRng(1));
    expect(s.queue).toHaveLength(10);
    expect(s.replay).toBe(false);
    expect(progress(s)).toEqual({ current: 1, total: 10, ratio: 0, score: 0, streak: 0 });
  });

  it('compte score, série et erreurs', () => {
    let s = startSession(theme, mode, OPTS, seededRng(1));
    const first = currentEntry(s);
    s = play(s, KO);
    expect(s.errors).toEqual([{ ...first, given: 'faux' }]);
    s = play(play(s, OK), OK);
    s = answer(s, OK, seededRng(0));
    expect(s.score).toBe(3);
    expect(s.streak).toBe(3);
    expect(s.feedback?.head).toMatch(/ 3 d'affilée !$/);
    expect(progress(s).streak).toBe(3);
  });

  it('affiche un encouragement tiré au hasard, ou « Raté… »', () => {
    const s = startSession(theme, mode, OPTS, seededRng(1));
    expect(engine.cheers).toContain(answer(s, OK, () => 0).feedback?.head);
    expect(answer(s, KO, () => 0).feedback).toEqual({ ok: false, head: 'Raté…', note: KO.note });
  });

  it('ignore une deuxième réponse à la même question', () => {
    const s = answer(startSession(theme, mode, OPTS, seededRng(1)), KO, seededRng(0));
    expect(answer(s, OK, seededRng(0))).toBe(s);
  });

  it('ne passe pas à la suite sans réponse', () => {
    const s = startSession(theme, mode, OPTS, seededRng(1));
    expect(next(s)).toBe(s);
  });

  it('se termine après la dernière question', () => {
    let s = startSession(theme, mode, { ...OPTS, count: 10 }, seededRng(1));
    for (let i = 0; i < 9; i++) s = play(s, OK);
    expect(hasNext(s)).toBe(false);
    s = play(s, KO);
    expect(isFinished(s)).toBe(true);
    expect(progress(s).ratio).toBe(1);
    expect(summary(s)).toEqual({ score: 9, total: 10, message: 'Très bien, il en reste peu à revoir.' });
  });

  it('rejoue les erreurs dans une partie marquée « replay »', () => {
    let s = startSession(theme, mode, OPTS, seededRng(1));
    const wrong = [currentEntry(s)];
    s = play(s, KO);
    s = play(s, OK);
    wrong.push(currentEntry(s));
    s = play(s, KO);
    const r = replayErrors(theme, mode, s, seededRng(2));
    expect(r.replay).toBe(true);
    expect(r.score).toBe(0);
    expect([...r.queue].sort((a, b) => a.itemId.localeCompare(b.itemId)))
      .toEqual([...wrong].sort((a, b) => a.itemId.localeCompare(b.itemId)));
  });
});

describe('endMessage', () => {
  it('suit les paliers du prototype', () => {
    expect(endMessage(1)).toBe('Sans faute ! Vous connaissez tout.');
    expect(endMessage(0.8)).toBe('Très bien, il en reste peu à revoir.');
    expect(endMessage(0.5)).toBe('Pas mal ! Rejouez vos erreurs pour progresser.');
    expect(endMessage(0.49)).toBe('C\'est en répétant qu\'on retient : rejouez vos erreurs.');
  });
});
