// Révision et accueil des frises : frise sélectionnable, mini-frise.
import { useMemo } from 'react';
import { position } from '../../../core/chrono';
import type { ChronologyTimelineTheme } from '../../../core/types';
import type { Selection } from '../geo/GeoReviewMap';
import type { Marks } from '../marks';
import { Frise } from './Frise';

export interface TimelineReviewProps {
  readonly theme: ChronologyTimelineTheme;
  readonly selection: Selection | null;
  readonly onPick: (id: string) => void;
}

export function TimelineReview({ theme, selection, onPick }: TimelineReviewProps) {
  const marks: Marks = useMemo(() => (selection ? new Map([[selection.id, 'sel']]) : new Map()), [selection]);
  return (
    <div className="frireview">
      <Frise theme={theme} marks={marks} live onPick={onPick} hoverLabel={theme.hoverLabel} />
    </div>
  );
}

/** Mini-frise sans texte pour la grande carte de mode de l'accueil. */
export function TimelineMini({ theme }: { readonly theme: ChronologyTimelineTheme }) {
  return (
    <div className="frimini" aria-hidden="true">
      {theme.items.map((it) => {
        const s = theme.spanOf(it);
        const left = position(s.start, theme.range);
        return <span key={it.id} style={{ left: `${left * 100}%`, width: `${(position(s.end, theme.range) - left) * 100}%` }} />;
      })}
    </div>
  );
}
