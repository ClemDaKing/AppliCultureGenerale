// Construction de la file de questions et tirage des QCM.
import { pick, shuffle, type Rng } from './random';
import type { AnyTheme, BaseItem, GameOptions, Mode, QuestionKind } from './types';

/** Une question de la file : un item et le type de question à lui poser. */
export interface QueueEntry {
  readonly itemId: string;
  readonly kindId: string;
}

/** Type de question, ou erreur s'il n'existe pas dans le thème. */
export function kindOf(theme: AnyTheme, kindId: string): QuestionKind<BaseItem> {
  const kind = theme.kinds[kindId];
  if (!kind) throw new Error(`Type de question inconnu : ${kindId}`);
  return kind;
}

/** Item du thème, ou erreur s'il n'existe pas. */
export function itemOf<I extends BaseItem>(theme: { readonly id: string; readonly items: readonly I[] }, itemId: string): I {
  const item = theme.items.find((it) => it.id === itemId);
  if (!item) throw new Error(`Item inconnu dans ${theme.id} : ${itemId}`);
  return item;
}

export function isEligible<I extends BaseItem>(kind: QuestionKind<I>, it: I): boolean {
  return kind.eligible ? kind.eligible(it) : true;
}

/** Items qu'une partie du mode peut poser avec ces options, avant mélange et troncature. */
export function modePool(theme: AnyTheme, mode: Mode, opts: GameOptions): readonly BaseItem[] {
  const pool = theme.pool(opts);
  const only = mode.kinds.length === 1 ? mode.kinds[0] : undefined;
  if (only === undefined) return pool;
  const kind = kindOf(theme, only);
  return pool.filter((it) => isEligible(kind, it));
}

/**
 * File de questions d'une partie :
 * items filtrés par les options du thème, puis, si le mode n'a qu'un type,
 * par l'éligibilité de ce type (la carte exclut l'outre-mer) ;
 * mélange, troncature au nombre demandé, et tirage d'un type éligible par item.
 */
export function buildQueue(theme: AnyTheme, mode: Mode, opts: GameOptions, rng: Rng): QueueEntry[] {
  const kinds = mode.kinds.map((id) => ({ id, kind: kindOf(theme, id) }));
  let items = shuffle(rng, modePool(theme, mode, opts));
  if (opts.count !== 'all') items = items.slice(0, opts.count);
  return items.map((it) => {
    const ok = kinds.filter((k) => isEligible(k.kind, it));
    return { itemId: it.id, kindId: pick(rng, ok).id };
  });
}

/**
 * Choix d'un QCM : la bonne réponse et jusqu'à 3 distracteurs uniques, le tout mélangé.
 * Avec moins de 3 distracteurs disponibles, le QCM a moins de 4 choix.
 */
export function makeChoices(right: string, pool: readonly string[], rng: Rng): string[] {
  const others = shuffle(rng, [...new Set(pool)].filter((x) => x !== right));
  return shuffle(rng, [right, ...others.slice(0, 3)]);
}
