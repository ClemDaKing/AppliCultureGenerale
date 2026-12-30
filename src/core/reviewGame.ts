// Partie « À revoir » : les questions déjà vues d'un thème, pas encore acquises, tous jeux confondus.
// Elle passe par une file imposée, comme « Rejouer mes erreurs » : ni record, ni classement.
import { engine } from './i18n/fr/engine';
import type { EngineTexts } from './i18n/texts';
import { isDue, questionKey, questionsOf, type Mastery } from './mastery';
import type { QueueEntry } from './queue';
import { shuffle, type Rng } from './random';
import { startSession, type SessionState } from './session';
import type { AnyTheme, GameOptions, Mode } from './types';

/** Identifiant réservé : ce jeu n'est pas au registre, il n'a donc ni record ni classement. */
export const REVIEW_ID = 'revoir';

export function reviewMode(theme: AnyTheme, t: EngineTexts = engine): Mode {
  return { id: REVIEW_ID, title: t.review, kinds: [...new Set(theme.modes.flatMap((m) => m.kinds))] };
}

/** Jeu d'une partie, par son identifiant : un jeu du thème, ou la partie « À revoir ». */
export function modeOf(theme: AnyTheme, modeId: unknown, t: EngineTexts = engine): Mode | undefined {
  return modeId === REVIEW_ID ? reviewMode(theme, t) : theme.modes.find((m) => m.id === modeId);
}

/** Questions à revoir aujourd'hui : les ratées d'abord, puis celles à confirmer ; au hasard dans chaque groupe. */
export function toReview(theme: AnyTheme, marks: Mastery, day: number, rng: Rng): QueueEntry[] {
  const due = questionsOf(theme).filter((q) => isDue(marks.get(questionKey(q)), day));
  const missed = (q: QueueEntry) => marks.get(questionKey(q))?.missed === true;
  return [...shuffle(rng, due.filter(missed)), ...shuffle(rng, due.filter((q) => !missed(q)))];
}

/** Les filtres du thème (outre-mer, continent…) ne s'appliquent pas : une question vue peut toujours être revue. */
const unfiltered = (o: GameOptions): GameOptions => ({ ...o, dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' });

/** Nouvelle partie « À revoir », au nombre de questions choisi ; `null` s'il n'y a rien à revoir. */
export function startReview(theme: AnyTheme, marks: Mastery, day: number, opts: GameOptions, rng: Rng, t: EngineTexts = engine): SessionState | null {
  const due = toReview(theme, marks, day, rng);
  const queue = opts.count === 'all' ? due : due.slice(0, opts.count);
  return queue.length > 0 ? startSession(theme, reviewMode(theme, t), unfiltered(opts), rng, queue) : null;
}

/** Titre d'une partie : « Carte », « Carte · erreurs » ou « À revoir ». */
export function gameTitle(mode: Mode, session: SessionState, errorsOnly: (title: string) => string): string {
  return session.replay && mode.id !== REVIEW_ID ? errorsOnly(mode.title) : mode.title;
}
