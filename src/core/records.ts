// Records et onglet mémorisé. Les clés du prototype sont conservées
// (`dep:best:<mode>` et `dep:sec`) pour ne pas perdre les records des joueurs.

/** Stockage clé / valeur injecté (localStorage dans le navigateur, mémoire dans les tests). */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface Best {
  readonly score: number;
  readonly n: number;
}

const PREFIX = 'dep:';
export const bestKey = (modeId: string): string => `${PREFIX}best:${modeId}`;
export const SECTION_KEY = `${PREFIX}sec`;

/** Lecture JSON tolérante : toute erreur (stockage indisponible, JSON invalide) donne `null`. */
export function read(storage: StorageAdapter, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function write(storage: StorageAdapter, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage plein ou interdit : on joue sans mémoriser, comme le prototype.
  }
}

function isBest(x: unknown): x is Best {
  if (typeof x !== 'object' || x === null) return false;
  const { score, n } = x as Record<string, unknown>;
  return typeof score === 'number' && typeof n === 'number' && n > 0;
}

export function loadBest(storage: StorageAdapter, modeId: string): Best | null {
  const b = read(storage, bestKey(modeId));
  return isBest(b) ? b : null;
}

/** Un nouveau résultat bat le record si son pourcentage est meilleur, ou égal avec plus de questions. */
export function beats(prev: Best | null, score: number, n: number): boolean {
  if (!prev) return true;
  const pct = score / n;
  const old = prev.score / prev.n;
  return pct > old || (pct === old && n > prev.n);
}

/** Enregistre le résultat s'il bat le record. Renvoie `true` si le record a changé. */
export function saveBestIfBetter(storage: StorageAdapter, modeId: string, score: number, n: number): boolean {
  if (n <= 0 || !beats(loadBest(storage, modeId), score, n)) return false;
  write(storage, bestKey(modeId), { score, n });
  return true;
}

/** Ce que la partie terminée change au record du mode. */
export type RecordResult =
  | { readonly kind: 'first'; readonly best: Best }
  | { readonly kind: 'beaten'; readonly best: Best; readonly previous: Best }
  | { readonly kind: 'kept'; readonly best: Best };

/** Enregistre le résultat s'il bat le record, et dit ce qui a changé (`null` : partie sans question). */
export function recordResult(storage: StorageAdapter, modeId: string, score: number, n: number): RecordResult | null {
  if (n <= 0) return null;
  const previous = loadBest(storage, modeId);
  const improved = saveBestIfBetter(storage, modeId, score, n);
  if (!previous) return { kind: 'first', best: { score, n } };
  return improved ? { kind: 'beaten', best: { score, n }, previous } : { kind: 'kept', best: previous };
}

/** Onglet mémorisé s'il fait partie des `valid`, sinon le premier. */
export function loadSection(storage: StorageAdapter, valid: readonly string[]): string | undefined {
  const s = read(storage, SECTION_KEY);
  return typeof s === 'string' && valid.includes(s) ? s : valid[0];
}

export function saveSection(storage: StorageAdapter, id: string): void {
  write(storage, SECTION_KEY, id);
}

/** Stockage en mémoire, pour les tests. */
export function memoryStorage(initial: Readonly<Record<string, string>> = {}): StorageAdapter & {
  readonly data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
}
