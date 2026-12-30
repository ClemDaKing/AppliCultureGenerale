// Découpage des écritures en petits lots : les règles du serveur limitent le travail par requête.

/** Suppressions par lot, loin de la limite de 1 000 expressions évaluées par requête. */
export const DELETE_BATCH_SIZE = 25;

/** Coupe une liste en morceaux de `size` éléments au plus, dans l'ordre. */
export function inBatches<T>(items: readonly T[], size: number): readonly (readonly T[])[] {
  if (!Number.isInteger(size) || size < 1) throw new Error('Taille de lot invalide');
  const batches: (readonly T[])[] = [];
  for (let i = 0; i < items.length; i += size) batches.push(items.slice(i, i + size));
  return batches;
}
