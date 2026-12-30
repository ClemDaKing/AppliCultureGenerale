import { describe, expect, it } from 'vitest';
import { loadPack } from './i18n/load';
import { advance, isDue, masteryProgress, questionKey, questionsOf, type Mark, type Mastery } from './mastery';
import { rankingOf } from './online/formats';
import { DEFAULT_OPTIONS } from './options';
import { describeQuestion } from './question';
import { kindOf } from './queue';
import { seededRng } from './random';
import { memoryStorage } from './records';
import { createRegistry, registry } from './registry';
import { gameTitle, modeOf, REVIEW_ID, reviewMode, startReview, toReview } from './reviewGame';
import { loadGame, saveGame } from './savedGame';
import { answer, next, replayErrors, startSession } from './session';

const TODAY = 20_000;
const dep = registry.get('dep');
const all = questionsOf(dep);
const rng = () => seededRng(4);
const errorsOnly = (s: string) => `${s} · erreurs`;
/** Donne un état à chaque question, dans l'ordre du thème. */
const marksOf = (...marks: readonly Mark[]): Mastery => new Map(marks.map((m, i) => [questionKey(all[i] ?? { itemId: '', kindId: '' }), m]));

const missedToday: Mark = { level: 0, day: TODAY, missed: true };
const missedBefore: Mark = { level: 1, day: TODAY - 3, missed: true };
const toConfirm: Mark = { level: 1, day: TODAY - 1, missed: false };
const rightToday: Mark = { level: 1, day: TODAY, missed: false };
const known: Mark = { level: 2, day: TODAY - 9, missed: false };

describe('toReview', () => {
  it('prend les ratées d’abord, puis celles à confirmer, sans les acquises ni celles réussies aujourd’hui', () => {
    const marks = marksOf(toConfirm, missedToday, rightToday, known, missedBefore, toConfirm);
    const keys = toReview(dep, marks, TODAY, rng()).map(questionKey);
    const at = (...idx: number[]) => idx.map((i) => questionKey(all[i] ?? { itemId: '', kindId: '' })).sort();
    expect(keys.slice(0, 2).sort()).toEqual(at(1, 4));
    expect(keys.slice(2).sort()).toEqual(at(0, 5));
  });

  it('retire pour la journée une question ratée puis réussie, et la repropose le lendemain', () => {
    const fixed = advance(advance(undefined, false, TODAY), true, TODAY);
    expect(fixed.level).toBe(0);
    expect(isDue(fixed, TODAY)).toBe(false);
    expect(isDue(fixed, TODAY + 1)).toBe(true);
  });

  it('compte comme la page du thème : chaque question vue est acquise, à revoir ou à confirmer', () => {
    const marks = marksOf(toConfirm, missedToday, rightToday, known, missedBefore, known);
    const p = masteryProgress(dep, marks, TODAY);
    expect(p).toMatchObject({ known: 2, review: 3, later: 1 });
    expect(toReview(dep, marks, TODAY, rng())).toHaveLength(3);
  });
});

describe('startReview', () => {
  const many = marksOf(...Array.from({ length: 30 }, () => toConfirm));

  it('suit le nombre de questions choisi, et rien d’autre à revoir donne null', () => {
    const size = (count: 10 | 20 | 'all') => startReview(dep, many, TODAY, { ...DEFAULT_OPTIONS, count }, rng())?.queue.length;
    expect([size(10), size(20), size('all')]).toEqual([10, 20, 30]);
    expect(startReview(dep, marksOf(known, rightToday), TODAY, DEFAULT_OPTIONS, rng())).toBeNull();
  });

  it('ignore les filtres du thème, mais garde la façon de répondre', () => {
    const s = startReview(dep, many, TODAY, { ...DEFAULT_OPTIONS, dom: false, elements: 20, style: 'type' }, rng());
    expect(s?.opts).toMatchObject({ dom: true, elements: 'all', continent: 'all', films: 'all', grands: false, style: 'type' });
  });

  it('ne donne ni record ni classement, même après « Rejouer mes erreurs »', () => {
    const s = startReview(dep, many, TODAY, DEFAULT_OPTIONS, rng());
    if (!s) throw new Error('partie attendue');
    const mode = reviewMode(dep);
    expect(s.replay).toBe(true);
    expect(rankingOf(dep, mode, s.opts, 10, s.replay)).toEqual({ ranked: false, reason: 'review' });
    const lost = next(answer(s, { ok: false, given: 'x', note: null }, rng()));
    expect(replayErrors(dep, mode, lost, rng())).toMatchObject({ modeId: REVIEW_ID, replay: true, queue: { length: 1 } });
  });

  it('se reprend après une interruption, avec son titre dans la langue du joueur', async () => {
    const st = memoryStorage();
    const s = startReview(dep, many, TODAY, DEFAULT_OPTIONS, rng());
    if (!s) throw new Error('partie attendue');
    const played = next(answer(s, { ok: true, given: '', note: null }, rng()));
    saveGame(st, played);
    expect(loadGame(st, registry)).toMatchObject({ mode: { id: REVIEW_ID, title: 'À revoir' }, session: played });
    const en = await loadPack('en');
    expect(modeOf(createRegistry(en).list()[0] ?? dep, REVIEW_ID, en.engine)?.title).toBe('To review');
  });
});

describe('tous les thèmes', () => {
  it.each(registry.list().map((t) => [t.id, t] as const))('%s : pose toutes ses questions, chacune avec sa bonne réponse', (_id, theme) => {
    const marks: Mastery = new Map(questionsOf(theme).map((q) => [questionKey(q), toConfirm]));
    for (const style of ['qcm', 'type'] as const) {
      const s = startReview(theme, marks, TODAY, { ...DEFAULT_OPTIONS, count: 'all', style }, rng());
      if (!s) throw new Error('partie attendue');
      expect(s.queue).toHaveLength(questionsOf(theme).length);
      // Une question de chaque type suffit : le tirage des choix est le même pour tous les items.
      for (const kindId of reviewMode(theme).kinds) {
        const entry = s.queue.find((q) => q.kindId === kindId);
        if (!entry) throw new Error(`type absent : ${kindId}`);
        const { input } = describeQuestion(theme, entry, s.opts, rng());
        const a = kindOf(theme, kindId).answer;
        const it = theme.items.find((x) => x.id === entry.itemId);
        if (input.kind === 'choices' && a.kind !== 'click' && it) expect(input.choices).toContain(a.right(it));
      }
    }
  });

  it('aucun jeu du registre ne porte l’identifiant réservé', () => {
    expect(registry.findMode(REVIEW_ID)).toBeUndefined();
  });
});

describe('gameTitle', () => {
  it('distingue une partie, ses erreurs et la partie « À revoir »', () => {
    const mode = dep.modes[0];
    if (!mode) throw new Error('mode');
    const s = startSession(dep, mode, DEFAULT_OPTIONS, rng());
    expect(gameTitle(mode, s, errorsOnly)).toBe('Carte');
    expect(gameTitle(mode, { ...s, replay: true }, errorsOnly)).toBe('Carte · erreurs');
    expect(gameTitle(reviewMode(dep), { ...s, replay: true }, errorsOnly)).toBe('À revoir');
  });
});
