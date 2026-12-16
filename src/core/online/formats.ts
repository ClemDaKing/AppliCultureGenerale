// Parties classées : formats, identifiants de classement et liste de tous les classements.
// Une partie n'est classée qu'avec les réglages par défaut du thème, pour que tous les joueurs
// d'un même classement aient joué la même partie.
import { assertNever } from '../assertNever';
import { DEFAULT_OPTIONS } from '../options';
import { kindOf, modePool } from '../queue';
import type { AnswerStyle, AnyTheme, GameOptions, Mode, ThemeSetting } from '../types';

export type RankedFormat = '10' | '20' | 'all';

/** Un classement : un mode, une longueur de partie et, si elle compte, une façon de répondre. */
export interface Board {
  /** `<mode>~<format>` ou `<mode>~<format>~<style>`, utilisé comme identifiant côté serveur. */
  readonly id: string;
  readonly modeId: string;
  readonly format: RankedFormat;
  /** `null` : le style ne change rien à ce mode (réponse par clic ou par image). */
  readonly style: AnswerStyle | null;
  /** Nombre de questions d'une partie de ce classement. */
  readonly n: number;
}

/** Raison pour laquelle une partie n'est pas classée. */
export type UnrankedReason = 'replay' | 'settings' | 'count';

export type Ranking =
  | { readonly ranked: true; readonly board: Board }
  | { readonly ranked: false; readonly reason: UnrankedReason };

export const BOARD_SEPARATOR = '~';
const STYLES: readonly AnswerStyle[] = ['qcm', 'type'];

/** Le style compte seulement si une question du mode se répond par QCM ou saisie de texte. */
export function styleMatters(theme: AnyTheme, mode: Mode): boolean {
  return mode.kinds.some((k) => kindOf(theme, k).answer.kind === 'text');
}

function isDefault(setting: ThemeSetting, opts: GameOptions): boolean {
  switch (setting) {
    case 'count':
      return true;
    case 'dom':
      return opts.dom === DEFAULT_OPTIONS.dom;
    case 'grands':
      return opts.grands === DEFAULT_OPTIONS.grands;
    case 'continent':
      return opts.continent === DEFAULT_OPTIONS.continent;
    case 'elements':
      return opts.elements === DEFAULT_OPTIONS.elements;
    case 'films':
      return opts.films === DEFAULT_OPTIONS.films;
    default:
      return assertNever(setting);
  }
}

/** Les réglages affichés par le thème (hors nombre de questions) sont ceux par défaut. */
export function hasDefaultSettings(theme: AnyTheme, opts: GameOptions): boolean {
  return theme.settings.every((s) => isDefault(s, opts));
}

/** Formats d'un mode : 10 et 20 seulement s'ils sont plus courts que la partie complète. */
export function formatsOf(size: number): readonly { readonly format: RankedFormat; readonly n: number }[] {
  const out: { format: RankedFormat; n: number }[] = [];
  if (size > 10) out.push({ format: '10', n: 10 });
  if (size > 20) out.push({ format: '20', n: 20 });
  if (size > 0) out.push({ format: 'all', n: size });
  return out;
}

export function boardId(modeId: string, format: RankedFormat, style: AnswerStyle | null): string {
  return [modeId, format, ...(style ? [style] : [])].join(BOARD_SEPARATOR);
}

function makeBoard(modeId: string, format: RankedFormat, n: number, style: AnswerStyle | null): Board {
  return { id: boardId(modeId, format, style), modeId, format, style, n };
}

/** Classements d'un mode, dans l'ordre d'affichage (format, puis QCM avant saisie). */
export function boardsOf(theme: AnyTheme, mode: Mode): readonly Board[] {
  const size = modePool(theme, mode, DEFAULT_OPTIONS).length;
  const styles = styleMatters(theme, mode) ? STYLES : [null];
  return formatsOf(size).flatMap(({ format, n }) => styles.map((style) => makeBoard(mode.id, format, n, style)));
}

/** Classement montré en premier : celui des réglages choisis à l'accueil, sinon le premier du mode. */
export function preferredBoard(theme: AnyTheme, mode: Mode, opts: GameOptions): Board | null {
  const boards = boardsOf(theme, mode);
  const style = styleMatters(theme, mode) ? opts.style : null;
  const format: RankedFormat = opts.count === 'all' ? 'all' : opts.count === 20 ? '20' : '10';
  const sameStyle = boards.filter((b) => b.style === style);
  return sameStyle.find((b) => b.format === format) ?? sameStyle[0] ?? boards[0] ?? null;
}

/** Tous les classements des thèmes donnés (pour les règles du serveur). */
export function allBoards(themes: readonly AnyTheme[]): readonly Board[] {
  return themes.flatMap((t) => t.modes.flatMap((m) => boardsOf(t, m)));
}

/** Classement d'une partie de `n` questions, ou raison pour laquelle elle n'est pas classée. */
export function rankingOf(theme: AnyTheme, mode: Mode, opts: GameOptions, n: number, replay: boolean): Ranking {
  if (replay) return { ranked: false, reason: 'replay' };
  if (!hasDefaultSettings(theme, opts)) return { ranked: false, reason: 'settings' };
  const style = styleMatters(theme, mode) ? opts.style : null;
  const board = boardsOf(theme, mode).find((b) => b.n === n && b.style === style);
  return board ? { ranked: true, board } : { ranked: false, reason: 'count' };
}

/** Explication affichée en fin de partie non classée. */
export function unrankedMessage(reason: UnrankedReason): string {
  switch (reason) {
    case 'replay':
      return 'Rejouer ses erreurs ne compte pas pour le classement.';
    case 'settings':
      return 'Partie non classée : seuls les réglages par défaut du thème comptent pour le classement.';
    case 'count':
      return 'Partie non classée : ce nombre de questions n’a pas de classement.';
    default:
      return assertNever(reason);
  }
}

/** Libellé d'un format : « 10 questions », « Toutes (96) ». */
export function formatLabel(board: Board): string {
  switch (board.format) {
    case '10':
    case '20':
      return `${board.format} questions`;
    case 'all':
      return `Toutes (${board.n})`;
    default:
      return assertNever(board.format);
  }
}

/** Libellé complet : « 20 questions · réponse tapée », « Toutes (96) ». */
export function boardLabel(board: Board): string {
  if (board.style === null) return formatLabel(board);
  return `${formatLabel(board)} · ${board.style === 'qcm' ? '4 choix' : 'réponse tapée'}`;
}
