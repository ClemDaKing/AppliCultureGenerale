// États visuels d'un item dans un renderer (carte, grille…), repris du prototype.
export type Mark = 'ok' | 'bad' | 'hint' | 'sel' | 'lit';
export type Marks = ReadonlyMap<string, Mark>;

/** Marques à montrer quand le visuel dépasse l'écran, par priorité. */
const FOCUS: readonly Mark[] = ['hint', 'lit', 'sel'];

/** Item sur lequel recentrer le visuel : bonne réponse, item allumé ou sélection. */
export function focusOf(marks: Marks): string | undefined {
  for (const m of FOCUS) {
    for (const [id, mark] of marks) if (mark === m) return id;
  }
  return undefined;
}

/** Item sélectionné en révision. */
export function selectedOf(marks: Marks): string | undefined {
  for (const [id, mark] of marks) if (mark === 'sel') return id;
  return undefined;
}
