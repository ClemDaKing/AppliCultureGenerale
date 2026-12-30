// Pseudo public d'un joueur : seule donnée personnelle affichée dans les classements.
import { assertNever } from '../assertNever';
import { canon } from '../normalize';

export const PSEUDO_MIN = 3;
export const PSEUDO_MAX = 20;

export type PseudoProblem = 'short' | 'long' | 'chars' | 'forbidden';

export type PseudoCheck =
  | { readonly ok: true; readonly pseudo: string; readonly key: string }
  | { readonly ok: false; readonly problem: PseudoProblem };

/** Lettres (accentuées comprises), chiffres, espaces, tirets et soulignés. */
const ALLOWED = /^[\p{L}\p{N} _-]+$/u;

/** Mots refusés quand ils forment à eux seuls un morceau du pseudo (forme `canon`). */
const FORBIDDEN_WORDS: readonly string[] = [
  'admin', 'administrateur', 'moderateur', 'modo', 'tableecolier', 'support',
  'con', 'conne', 'pute', 'bite', 'nique', 'niquer', 'ntm', 'fdp', 'pd', 'negre', 'nazi', 'shit', 'cunt', 'whore',
];

/** Mots refusés même à l'intérieur d'un mot (« grosconnard ») : assez longs pour ne pas toucher de mot innocent. */
const FORBIDDEN_INSIDE: readonly string[] = [
  'connard', 'connasse', 'salope', 'salaud', 'putain', 'encule', 'merde', 'couille', 'tapette',
  'hitler', 'fuck', 'bitch', 'nigger', 'nigga',
];

/** Espaces de début et de fin retirés, espaces multiples réduits. */
export function cleanPseudo(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/**
 * Clé d'unicité : deux pseudos de même clé sont considérés comme identiques
 * (« Jean-Édouard » et « jean edouard »).
 */
export function pseudoKey(pseudo: string): string {
  return canon(pseudo);
}

function isForbidden(pseudo: string, key: string): boolean {
  const parts = pseudo.split(/[\s_-]+/).map(canon);
  return FORBIDDEN_WORDS.some((w) => parts.includes(w) || key === w) || FORBIDDEN_INSIDE.some((w) => key.includes(w));
}

export function checkPseudo(raw: string): PseudoCheck {
  const pseudo = cleanPseudo(raw);
  if ([...pseudo].length > PSEUDO_MAX) return { ok: false, problem: 'long' };
  if (pseudo !== '' && !ALLOWED.test(pseudo)) return { ok: false, problem: 'chars' };
  const key = pseudoKey(pseudo);
  if (key.length < PSEUDO_MIN) return { ok: false, problem: 'short' };
  if (isForbidden(pseudo, key)) return { ok: false, problem: 'forbidden' };
  return { ok: true, pseudo, key };
}

/** Le pseudo est définitif dès le premier résultat classé (`boards` : classements où le joueur a un résultat). */
export function pseudoLocked(boards: readonly string[]): boolean {
  return boards.length > 0;
}

export function pseudoMessage(problem: PseudoProblem): string {
  switch (problem) {
    case 'short':
      return `Le pseudo doit compter au moins ${PSEUDO_MIN} lettres ou chiffres.`;
    case 'long':
      return `Le pseudo ne peut pas dépasser ${PSEUDO_MAX} caractères.`;
    case 'chars':
      return 'Le pseudo ne peut contenir que des lettres, des chiffres, des espaces, « - » et « _ ».';
    case 'forbidden':
      return 'Ce pseudo n’est pas accepté. Choisissez-en un autre.';
    default:
      return assertNever(problem);
  }
}
