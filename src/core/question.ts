// Description d'une question à afficher, et évaluation des réponses.
import { judge } from './normalize';
import { itemOf, kindOf, makeChoices, type QueueEntry } from './queue';
import type { Rng } from './random';
import type { GameOptions, QuestionKind, Subject, Theme } from './types';

/** Façon de répondre à la question affichée. */
export type QuestionInput =
  | { readonly kind: 'click' }
  | { readonly kind: 'choices'; readonly choices: readonly string[] }
  | { readonly kind: 'typed'; readonly placeholder: string };

export interface QuestionView {
  readonly itemId: string;
  readonly label: string;
  readonly subject: Subject;
  readonly map: QuestionKind<unknown>['map'];
  readonly help: string;
  readonly input: QuestionInput;
}

/** Précision affichée sous le verdict. */
export type AnswerNote =
  | { readonly kind: 'spelling'; readonly right: string }
  | { readonly kind: 'wrote'; readonly given: string }
  | { readonly kind: 'clicked'; readonly pickedId: string; readonly name: string };

export interface AnswerResult {
  readonly ok: boolean;
  /** Réponse donnée, conservée dans la liste des erreurs. */
  readonly given: string;
  readonly note: AnswerNote | null;
}

/** Prépare l'affichage d'une question (tire les choix du QCM si besoin). */
export function describeQuestion(theme: Theme, entry: QueueEntry, opts: GameOptions, rng: Rng): QuestionView {
  const it = itemOf(theme, entry.itemId);
  const kind = kindOf(theme, entry.kindId);
  const a = kind.answer;
  const input: QuestionInput =
    a.kind === 'click'
      ? { kind: 'click' }
      : opts.style === 'qcm'
        ? { kind: 'choices', choices: makeChoices(a.right(it), a.pool(it, opts), rng) }
        : { kind: 'typed', placeholder: a.placeholder };
  return {
    itemId: it.id,
    label: kind.label,
    subject: kind.subject(it),
    map: kind.map,
    help: kind.help,
    input,
  };
}

function textAnswer(theme: Theme, entry: QueueEntry) {
  const a = kindOf(theme, entry.kindId).answer;
  if (a.kind !== 'text') throw new Error(`La question ${entry.kindId} ne se répond pas par du texte`);
  return { a, it: itemOf(theme, entry.itemId) };
}

/** Bonne réponse attendue (questions textuelles). */
export function rightAnswer(theme: Theme, entry: QueueEntry): string {
  const { a, it } = textAnswer(theme, entry);
  return a.right(it);
}

/** Choix d'un QCM : juste si identique à la bonne réponse. */
export function evaluateChoice(theme: Theme, entry: QueueEntry, value: string): AnswerResult {
  return { ok: value === rightAnswer(theme, entry), given: value, note: null };
}

/** Saisie libre ; `null` si la saisie est vide (rien ne se passe). */
export function evaluateTyped(theme: Theme, entry: QueueEntry, input: string): AnswerResult | null {
  const { a, it } = textAnswer(theme, entry);
  const right = a.right(it);
  const verdict = judge(input, [right, ...a.alt(it)], a.exact);
  if (verdict === null) return null;
  const note: AnswerNote | null =
    verdict === 'almost' ? { kind: 'spelling', right }
    : verdict === 'bad' ? { kind: 'wrote', given: input }
    : null;
  return { ok: verdict !== 'bad', given: input, note };
}

/** Clic sur la carte ; `null` si la question ne se répond pas par un clic. */
export function evaluateClick(theme: Theme, entry: QueueEntry, pickedId: string): AnswerResult | null {
  if (kindOf(theme, entry.kindId).answer.kind !== 'click') return null;
  if (pickedId === entry.itemId) return { ok: true, given: '', note: null };
  const name = theme.pickedName(itemOf(theme, pickedId));
  return { ok: false, given: name, note: { kind: 'clicked', pickedId, name } };
}
