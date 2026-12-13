// Déroulement d'une partie : fonctions pures qui renvoient un nouvel état.
import type { AnswerNote, AnswerResult } from './question';
import { buildQueue, type QueueEntry } from './queue';
import { pick, shuffle, type Rng } from './random';
import type { AnyTheme, GameOptions, Mode } from './types';

export interface ErrorEntry extends QueueEntry {
  readonly given: string;
}

export interface Feedback {
  readonly ok: boolean;
  /** « Bravo ! », « Raté… », « Exact ! 3 d'affilée ! »… */
  readonly head: string;
  readonly note: AnswerNote | null;
}

export interface SessionState {
  readonly themeId: string;
  readonly modeId: string;
  readonly opts: GameOptions;
  readonly queue: readonly QueueEntry[];
  readonly index: number;
  readonly score: number;
  readonly streak: number;
  readonly errors: readonly ErrorEntry[];
  /** Partie « Rejouer mes erreurs » : pas de record. */
  readonly replay: boolean;
  /** Verdict de la question courante ; `null` tant qu'elle n'a pas de réponse. */
  readonly feedback: Feedback | null;
}

export const CHEERS = ['Bravo !', 'Exact !', 'Parfait !', 'Bien vu !', 'Oui !'] as const;

/** Nouvelle partie ; avec `queue`, c'est une partie « erreurs ». */
export function startSession(
  theme: AnyTheme, mode: Mode, opts: GameOptions, rng: Rng, queue?: readonly QueueEntry[],
): SessionState {
  return {
    themeId: theme.id,
    modeId: mode.id,
    opts,
    queue: queue ?? buildQueue(theme, mode, opts, rng),
    index: 0,
    score: 0,
    streak: 0,
    errors: [],
    replay: queue !== undefined,
    feedback: null,
  };
}

export function currentEntry(s: SessionState): QueueEntry {
  const entry = s.queue[s.index];
  if (!entry) throw new Error('Plus de question dans la file');
  return entry;
}

/** Enregistre la réponse à la question courante ; sans effet si elle a déjà une réponse. */
export function answer(s: SessionState, result: AnswerResult, rng: Rng): SessionState {
  if (s.feedback) return s;
  const { ok } = result;
  const streak = ok ? s.streak + 1 : 0;
  let head: string = ok ? pick(rng, CHEERS) : 'Raté…';
  if (ok && streak >= 3) head += ` ${streak} d'affilée !`;
  return {
    ...s,
    score: s.score + (ok ? 1 : 0),
    streak,
    errors: ok ? s.errors : [...s.errors, { ...currentEntry(s), given: result.given }],
    feedback: { ok, head, note: result.note },
  };
}

/** Il reste au moins une question après la courante. */
export function hasNext(s: SessionState): boolean {
  return s.index + 1 < s.queue.length;
}

/** Passe à la question suivante (l'index peut atteindre la fin de file). */
export function next(s: SessionState): SessionState {
  if (!s.feedback) return s;
  return { ...s, index: s.index + 1, feedback: null };
}

export function isFinished(s: SessionState): boolean {
  return s.index >= s.queue.length;
}

export interface Progress {
  /** Numéro de la question affichée, de 1 à `total`. */
  readonly current: number;
  readonly total: number;
  /** Avancement de 0 à 1 (questions passées). */
  readonly ratio: number;
  readonly score: number;
  /** Série affichée à partir de 3 bonnes réponses d'affilée, sinon 0. */
  readonly streak: number;
}

export function progress(s: SessionState): Progress {
  const total = s.queue.length;
  return {
    current: Math.min(s.index + 1, total),
    total,
    ratio: isFinished(s) ? 1 : s.index / total,
    score: s.score,
    streak: s.streak >= 3 ? s.streak : 0,
  };
}

/** Partie sur les seules erreurs, dans un ordre mélangé. */
export function replayErrors(theme: AnyTheme, mode: Mode, s: SessionState, rng: Rng): SessionState {
  const queue = shuffle(rng, s.errors.map(({ itemId, kindId }) => ({ itemId, kindId })));
  return startSession(theme, mode, s.opts, rng, queue);
}

export interface Summary {
  readonly score: number;
  readonly total: number;
  readonly message: string;
}

/** Message de fin selon le pourcentage de bonnes réponses. */
export function endMessage(pct: number): string {
  if (pct === 1) return 'Sans faute ! Vous connaissez tout.';
  if (pct >= 0.8) return 'Très bien, il en reste peu à revoir.';
  if (pct >= 0.5) return 'Pas mal ! Rejouez vos erreurs pour progresser.';
  return 'C\'est en répétant qu\'on retient : rejouez vos erreurs.';
}

export function summary(s: SessionState): Summary {
  const total = s.queue.length;
  return { score: s.score, total, message: endMessage(s.score / total) };
}
