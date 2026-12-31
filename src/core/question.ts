// Description d'une question à afficher, et évaluation des réponses.
import type { Locale } from './i18n/locale';
import { judge } from './normalize';
import { isEligible, itemOf, kindOf, makeChoices, type QueueEntry } from './queue';
import type { Rng } from './random';
import type { AnyTheme, Fiche, GameOptions, QuestionKind, Subject } from './types';

/** Affichage des choix d'un QCM : texte, ou drapeau dont le choix est le code. */
export type ChoiceDisplay = 'text' | 'flag';

/** Façon de répondre à la question affichée. */
export type QuestionInput =
  | { readonly kind: 'click' }
  | { readonly kind: 'choices'; readonly choices: readonly string[]; readonly display: ChoiceDisplay }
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
export function describeQuestion(theme: AnyTheme, entry: QueueEntry, opts: GameOptions, rng: Rng): QuestionView {
  const it = itemOf(theme, entry.itemId);
  const kind = kindOf(theme, entry.kindId);
  const a = kind.answer;
  const input: QuestionInput =
    a.kind === 'click' ? { kind: 'click' }
    : a.kind === 'pick' ? { kind: 'choices', choices: makeChoices(a.right(it), a.pool(it, opts), rng), display: a.display }
    : opts.style === 'qcm' ? { kind: 'choices', choices: makeChoices(a.right(it), a.pool(it, opts), rng), display: 'text' }
    : { kind: 'typed', placeholder: a.placeholder };
  return {
    itemId: it.id,
    label: kind.label,
    subject: kind.subject(it, rng),
    map: kind.map,
    help: kind.help,
    input,
  };
}

function textAnswer(theme: AnyTheme, entry: QueueEntry) {
  const a = kindOf(theme, entry.kindId).answer;
  if (a.kind !== 'text') throw new Error(`La question ${entry.kindId} ne se répond pas par du texte`);
  return { a, it: itemOf(theme, entry.itemId) };
}

/** Bonne réponse attendue d'un QCM (texte, ou code du visuel). */
export function rightAnswer(theme: AnyTheme, entry: QueueEntry): string {
  const a = kindOf(theme, entry.kindId).answer;
  if (a.kind === 'click') throw new Error(`La question ${entry.kindId} se répond par un clic`);
  return a.right(itemOf(theme, entry.itemId));
}

/** Choix d'un QCM : juste si identique à la bonne réponse ; un visuel est mémorisé par son nom. */
export function evaluateChoice(theme: AnyTheme, entry: QueueEntry, value: string): AnswerResult {
  const a = kindOf(theme, entry.kindId).answer;
  const given = a.kind === 'pick' ? a.label(value) : value;
  return { ok: value === rightAnswer(theme, entry), given, note: null };
}

/** Fiche d'un item, par son identifiant. */
export function ficheOf(theme: AnyTheme, itemId: string): Fiche {
  return theme.fiche(itemOf(theme, itemId));
}

/** Langues publiées avant cette règle : leur tolérance ne change pas (règle 5 du projet). */
const KEEPS_NEAR_NAMES: readonly Locale[] = ['fr', 'en'];

/** Saisie qui est exactement la réponse d'un autre item : « Radio » pour « Rodio » n'est pas une faute de frappe. */
function namesAnother(theme: AnyTheme, entry: QueueEntry, input: string): boolean {
  if (KEEPS_NEAR_NAMES.includes(theme.locale)) return false;
  const kind = kindOf(theme, entry.kindId);
  const { a, it } = textAnswer(theme, entry);
  const right = a.right(it);
  return theme.items.some((x) => isEligible(kind, x) && a.right(x) !== right && judge(input, [a.right(x), ...a.alt(x)], true, theme.locale) === 'ok');
}

/** Saisie libre ; `null` si la saisie est vide (rien ne se passe). */
export function evaluateTyped(theme: AnyTheme, entry: QueueEntry, input: string): AnswerResult | null {
  const { a, it } = textAnswer(theme, entry);
  const right = a.right(it);
  const exact = a.exactFor ? a.exactFor(it) : a.exact;
  const judged = judge(input, [right, ...a.alt(it)], exact, theme.locale);
  if (judged === null) return null;
  const verdict = judged === 'almost' && namesAnother(theme, entry, input) ? 'bad' : judged;
  const note: AnswerNote | null =
    verdict === 'almost' ? { kind: 'spelling', right }
    : verdict === 'bad' ? { kind: 'wrote', given: input }
    : null;
  return { ok: verdict !== 'bad', given: input, note };
}

/** Clic sur la carte ; `null` si la question ne se répond pas par un clic. */
export function evaluateClick(theme: AnyTheme, entry: QueueEntry, pickedId: string): AnswerResult | null {
  if (kindOf(theme, entry.kindId).answer.kind !== 'click') return null;
  if (pickedId === entry.itemId) return { ok: true, given: '', note: null };
  const name = theme.pickedName(itemOf(theme, pickedId));
  return { ok: false, given: name, note: { kind: 'clicked', pickedId, name } };
}
