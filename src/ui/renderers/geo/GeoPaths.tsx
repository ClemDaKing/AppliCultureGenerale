// Tracés de la carte, avec les états visuels du prototype (ok, bad, hint, sel, lit).
import { memo } from 'react';
import { DEP_PATHS, RIVER_PATHS } from '../../../core/geo';
import { RIVS } from '../../../core/themes/rivieres';

export type Layer = 'dep' | 'riv';
export type Mark = 'ok' | 'bad' | 'hint' | 'sel' | 'lit';
export type Marks = ReadonlyMap<string, Mark>;

const DEP_ENTRIES = Object.entries(DEP_PATHS);
/** Petites rivières dessous, grands fleuves dessus (tri stable, comme le prototype). */
const RIVERS_DRAWN = [...RIVS].sort((a, b) => Number(a.fleuve) - Number(b.fleuve) || Number(a.big) - Number(b.big));

const withMark = (base: string, mark: Mark | undefined) => (mark ? `${base} ${mark}` : base);

interface Props {
  readonly layer: Layer;
  readonly marks: Marks;
  readonly visible?: ReadonlySet<string> | undefined;
}

export const GeoPaths = memo(function GeoPaths({ layer, marks, visible }: Props) {
  if (layer === 'dep') {
    return DEP_ENTRIES.map(([num, d]) => <path key={num} d={d} className={withMark('dep', marks.get(num))} data-id={num} />);
  }
  return (
    <>
      {DEP_ENTRIES.map(([num, d]) => <path key={num} d={d} className="bg" />)}
      {RIVERS_DRAWN.map((r) => {
        const d = RIVER_PATHS[r.key];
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
