// Questions acquises : ce que le joueur sait, thème par thème, gardé sur l'appareil.
// Une question = un item et un type de question (le numéro du Gard et sa préfecture comptent séparément).
// Règles : deux bonnes réponses données deux jours différents ; une erreur recule d'un cran ; une absence ne retire rien.
import { isEligible, kindOf, type QueueEntry } from './queue';
import { read, write, type StorageAdapter } from './records';
import type { AnyTheme } from './types';

/** Bonnes réponses, à des jours différents, pour qu'une question soit acquise. */
export const KNOWN_LEVEL = 2;

export interface Mark {
  /** De 0 (vue, à revoir) à `KNOWN_LEVEL` (acquise). */
  readonly level: number;
  /** Jour de la dernière réponse qui a compté (voir `dayNumber`). */
  readonly day: number;
  /** Dernière réponse fausse : à revoir dès aujourd'hui. */
  readonly missed: boolean;
}

/** Questions déjà vues d'un thème ; une question absente n'a jamais été posée. */
export type Mastery = ReadonlyMap<string, Mark>;

export const masteryKey = (themeId: string): string => `ecolier:acquis:${themeId}`;
export const questionKey = ({ kindId, itemId }: QueueEntry): string => `${kindId}:${itemId}`;

/** Numéro du jour, au calendrier du joueur : change à minuit chez lui, pas à minuit UTC. */
export function dayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

/** Nouvel état d'une question. Une fois répondue dans la journée, elle ne peut plus avancer avant le lendemain. */
export function advance(mark: Mark | undefined, ok: boolean, day: number): Mark {
  const level = mark?.level ?? 0;
  if (!ok) return { level: Math.max(0, level - 1), day, missed: true };
  if (mark?.day === day) return { ...mark, missed: false };
  return { level: Math.min(KNOWN_LEVEL, level + 1), day, missed: false };
}

/** Question vue, pas acquise, et qu'il est utile de reposer aujourd'hui : ratée, ou vue un autre jour. */
export function isDue(mark: Mark | undefined, day: number): boolean {
  return mark !== undefined && mark.level < KNOWN_LEVEL && (mark.missed || mark.day !== day);
}

const isCount = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;

/** Relit les acquis d'un thème ; une entrée abîmée est ignorée, les autres sont gardées. */
export function loadMastery(storage: StorageAdapter, themeId: string): Mastery {
  const x = read(storage, masteryKey(themeId));
  const marks = new Map<string, Mark>();
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return marks;
  for (const [key, v] of Object.entries(x)) {
    if (!Array.isArray(v)) continue;
    const [level, day, missed] = v as readonly unknown[];
    if (isCount(level) && level <= KNOWN_LEVEL && isCount(day)) marks.set(key, { level, day, missed: missed === 1 });
  }
  return marks;
}

/** Enregistre une réponse. Format court (`"type:item": [niveau, jour]`, plus `1` si elle est ratée) : un thème peut avoir des milliers de questions. */
export function recordAnswer(storage: StorageAdapter, themeId: string, entry: QueueEntry, ok: boolean, day: number): void {
  const marks = new Map(loadMastery(storage, themeId));
  const key = questionKey(entry);
  marks.set(key, advance(marks.get(key), ok, day));
  write(storage, masteryKey(themeId), Object.fromEntries([...marks].map(([k, m]) => [k, m.missed ? [m.level, m.day, 1] : [m.level, m.day]])));
}

/** Toutes les questions qu'un thème peut poser, tous jeux confondus, chacune une seule fois. */
export function questionsOf(theme: AnyTheme): QueueEntry[] {
  const kinds = [...new Set(theme.modes.flatMap((m) => m.kinds))];
  return kinds.flatMap((kindId) => {
    const kind = kindOf(theme, kindId);
    return theme.items.filter((it) => isEligible(kind, it)).map((it) => ({ itemId: it.id, kindId }));
  });
}

export interface MasteryProgress {
  readonly known: number;
  /** À revoir dès aujourd'hui. */
  readonly review: number;
  /** Réussies aujourd'hui, à confirmer un autre jour. */
  readonly later: number;
  readonly total: number;
  /** De 0 à 100, arrondi vers le bas : 100 seulement si tout est acquis, 0 seulement si rien ne l'est. */
  readonly percent: number;
}

/** Avancement d'un thème, ou `null` tant qu'aucune de ses questions n'a été vue. */
export function masteryProgress(theme: AnyTheme, marks: Mastery, day: number): MasteryProgress | null {
  if (marks.size === 0) return null;
  const questions = questionsOf(theme);
  const seen = questions.flatMap((q) => marks.get(questionKey(q)) ?? []);
  if (seen.length === 0) return null;
  const known = seen.filter((m) => m.level === KNOWN_LEVEL).length;
  const review = seen.filter((m) => isDue(m, day)).length;
  const total = questions.length;
  const percent = known === 0 ? 0 : Math.max(1, Math.floor((known / total) * 100));
  return { known, review, later: seen.length - known - review, total, percent };
}
