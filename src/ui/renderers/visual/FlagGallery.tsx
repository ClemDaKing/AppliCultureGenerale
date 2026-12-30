// Révision des drapeaux : galerie cliquable, synchronisée avec le tableau.
import { useEffect, useRef } from 'react';
import type { VisualIdentTheme } from '../../../core/types';
import { Flag } from '../../Flag';
import { revealIn } from '../../hooks/useScrollBox';
import type { Selection } from '../geo/GeoReviewMap';

export interface FlagGalleryProps {
  readonly theme: VisualIdentTheme;
  readonly selection: Selection | null;
  readonly onPick: (id: string) => void;
}

export function FlagGallery({ theme, selection, onPick }: FlagGalleryProps) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selection || selection.fromMap) return;
    const item = grid.current?.querySelector(`[data-id="${selection.id}"]`);
    if (grid.current && item) revealIn(grid.current, item);
  }, [selection]);

  const selected = theme.items.find((c) => c.id === selection?.id);
  return (
    <>
      <div className="flaggrid" ref={grid}>
        {theme.items.map((c) => (
          <button
            key={c.id}
            type="button"
            data-id={c.id}
            className={selection?.id === c.id ? 'sel' : undefined}
            aria-label={c.nom}
            title={c.nom}
            onClick={() => onPick(c.id)}
          >
            <Flag code={c.code} />
          </button>
        ))}
      </div>
      {selected && <p className="flagname">{selected.nom}</p>}
    </>
  );
}

/** Mosaïque de drapeaux pour la grande carte de mode de l'accueil. */
const MOSAIC = ['fr', 'jp', 'br', 'ca', 'za', 'in', 'gr', 'kr'] as const;

export function FlagMosaic() {
  return (
    <div className="flagmosaic" aria-hidden="true">
      {MOSAIC.map((code) => <Flag key={code} code={code} />)}
    </div>
  );
}
