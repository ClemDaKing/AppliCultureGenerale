// Révision et accueil du tableau périodique : grille sélectionnable, légende, mini-tableau.
import { useMemo } from 'react';
import type { Famille, StructuredMatrixTheme } from '../../../core/types';
import { useLanguage } from '../../i18n/language';
import type { Selection } from '../geo/GeoReviewMap';
import type { Marks } from '../marks';
import { MatrixGrid } from './MatrixGrid';

export interface MatrixReviewProps {
  readonly theme: StructuredMatrixTheme;
  readonly selection: Selection | null;
  readonly onPick: (id: string) => void;
}

export function MatrixReview({ theme, selection, onPick }: MatrixReviewProps) {
  const { familles } = useLanguage().pack.texts.tableau;
  const marks: Marks = useMemo(() => (selection ? new Map([[selection.id, 'sel']]) : new Map()), [selection]);
  return (
    <div className="ptreview">
      <MatrixGrid theme={theme} marks={marks} live onPick={onPick} hoverLabel={theme.hoverLabel} />
      <ul className="ptlegend">
        {(Object.entries(familles) as [Famille, string][]).map(([f, label]) => (
          <li key={f}><span className={`swatch fam-${f}`} />{label}</li>
        ))}
      </ul>
    </div>
  );
}

/** Mini-tableau sans texte pour la grande carte de mode de l'accueil. */
export function MatrixMini({ theme }: { readonly theme: StructuredMatrixTheme }) {
  return (
    <div className="ptmini" aria-hidden="true">
      {theme.items.map((it) => {
        const { row, col } = theme.cellOf(it);
        return <span key={it.id} style={{ gridRow: row, gridColumn: col }} />;
      })}
    </div>
  );
}
