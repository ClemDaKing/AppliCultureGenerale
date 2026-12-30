// Nom écrit sur un visuel de révision : l'item survolé à la souris, sinon l'item sélectionné.
// Au téléphone, il n'y a pas de survol et la fiche peut être plus bas que l'écran : c'est ici qu'on lit ce qu'on a touché.
import { useCallback, useEffect, useRef, type RefObject } from 'react';

export interface ItemNote {
  /** À poser sur l'élément, vide, qui reçoit le texte. */
  readonly ref: RefObject<HTMLDivElement | null>;
  /** Nom de l'item survolé, ou `null` en le quittant. */
  readonly hover: (label: string | null) => void;
}

/** `selected` : nom de l'item sélectionné (vide : aucun). Écrit sans rendu React, pour suivre la souris. */
export function useItemNote(selected: string): ItemNote {
  const ref = useRef<HTMLDivElement>(null);
  const hover = useCallback((label: string | null) => {
    if (ref.current) ref.current.textContent = label ?? selected;
  }, [selected]);
  useEffect(() => hover(null), [hover]);
  return { ref, hover };
}
