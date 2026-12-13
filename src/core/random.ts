/** Source de hasard injectable : renvoie un nombre dans [0, 1[. */
export type Rng = () => number;

/** Hasard réel, pour l'application. */
export const mathRng: Rng = () => Math.random();

/** Générateur à graine (mulberry32), pour des tests déterministes. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Entier dans [0, n[. */
export function randomInt(rng: Rng, n: number): number {
  return Math.floor(rng() * n);
}

/** Élément au hasard d'un tableau non vide. */
export function pick<T>(rng: Rng, list: readonly T[]): T {
  const x = list[randomInt(rng, list.length)];
  if (x === undefined) throw new Error('pick : liste vide');
  return x;
}

/** Mélange de Fisher-Yates ; renvoie une copie, l'original n'est pas modifié. */
export function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}
