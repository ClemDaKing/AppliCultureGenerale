// Tracés de la carte, avec les états visuels du prototype (ok, bad, hint, sel, lit).
import { memo, use, useMemo } from 'react';
import { loadGeo } from '../../../core/geo';
import { RIVS } from '../../../core/themes/rivieres';

import type { Mark, Marks } from '../marks';

export type { Mark, Marks };
export type Layer = 'dep' | 'riv';

/** Petites rivières dessous, grands fleuves dessus (tri stable, comme le prototype). */
const RIVERS_DRAWN = [...RIVS].sort((a, b) => Number(a.fleuve) - Number(b.fleuve) || Number(a.big) - Number(b.big));

const withMark = (base: string, mark: Mark | undefined) => (mark ? `${base} ${mark}` : base);

interface Props {
  readonly layer: Layer;
  readonly marks: Marks;
  readonly visible?: ReadonlySet<string> | undefined;
}

/** Suspend le rendu tant que les tracés ne sont pas chargés (prévoir un `<Suspense>` autour). */
export const GeoPaths = memo(function GeoPaths({ layer, marks, visible }: Props) {
  const geo = use(loadGeo());
  const depEntries = useMemo(() => Object.entries(geo.deps), [geo]);
  if (layer === 'dep') {
    return depEntries.map(([num, d]) => <path key={num} d={d} className={withMark('dep', marks.get(num))} data-id={num} />);
  }
  return (
    <>
      {depEntries.map(([num, d]) => <path key={num} d={d} className="bg" />)}
      {RIVERS_DRAWN.map((r) => {
        const d = geo.rivers[r.key];
        return (
          <g
            key={r.key}
            className={withMark(r.big ? 'r big' : 'r', marks.get(r.key))}
            data-id={r.key}
            style={visible && !visible.has(r.key) ? { display: 'none' } : undefined}
          >
            <path d={d} className="riv" />
            <path d={d} className="hit" />
          </g>
        );
      })}
    </>
  );
});
