// Tracés de la carte, avec les états visuels du prototype (ok, bad, hint, sel, lit).
import { memo, use, useMemo } from 'react';
import { loadGeo, type MapId } from '../../../core/geo';
import type { GeoLayer } from '../../../core/types';

import type { Mark, Marks } from '../marks';

export type { Mark, Marks };

const withMark = (base: string, mark: Mark | undefined) => (mark ? `${base} ${mark}` : base);

interface Props {
  readonly map: MapId;
  readonly layer: GeoLayer;
  readonly marks: Marks;
  /** Lignes affichées (absent : toutes). */
  readonly visible?: ReadonlySet<string> | undefined;
}

/** Suspend le rendu tant que les tracés ne sont pas chargés (prévoir un `<Suspense>` autour). */
export const GeoPaths = memo(function GeoPaths({ map, layer, marks, visible }: Props) {
  const geo = use(loadGeo(map));
  const areas = useMemo(() => Object.entries(geo.areas), [geo]);
  if (layer.kind === 'area') {
    return (
      <>
        {geo.decor && <path d={geo.decor} className="bg" />}
        {areas.map(([id, d]) => <path key={id} d={d} className={withMark('dep', marks.get(id))} data-id={id} />)}
      </>
    );
  }
  return (
    <>
      {areas.map(([id, d]) => <path key={id} d={d} className="bg" />)}
      {layer.order.map((id) => {
        const d = geo.lines[id];
        return (
          <g
            key={id}
            className={withMark(layer.big.has(id) ? 'r big' : 'r', marks.get(id))}
            data-id={id}
            style={visible && !visible.has(id) ? { display: 'none' } : undefined}
          >
            <path d={d} className="riv" />
            <path d={d} className="hit" />
          </g>
        );
      })}
    </>
  );
});
