// Carte interactive (zones ou lignes) : tracés, zoom, survol, clic. Tout ce qui change d'une carte à l'autre vient du thème.
import { Suspense, useImperativeHandle, useRef, type Ref } from 'react';
import type { GeoMapTheme } from '../../../core/types';
import { BUTTON_FACTOR, fitBoxes, fullView, zoomCenter, type Box } from '../../../core/viewBox';
import { useItemNote } from '../../hooks/useItemNote';
import { useMapGestures } from '../../hooks/useMapGestures';
import { useViewBox } from '../../hooks/useViewBox';
import { useLanguage } from '../../i18n/language';
import { selectedOf } from '../marks';
import { GeoPaths, type Marks } from './GeoPaths';

export interface MapHandle {
  /** Revient à la carte entière (animé). */
  reset(): void;
  /** Encadre des items, sans descendre sous `minW` unités de large. */
  zoomTo(ids: readonly string[], minW?: number): void;
  /** Boîte englobante d'un item, s'il est tracé. */
  boxOf(id: string): Box | null;
}

interface Props {
  readonly theme: GeoMapTheme;
  readonly marks: Marks;
  readonly live: boolean;
  readonly dimmed?: boolean;
  /** Lignes affichées (absent : toutes). */
  readonly visible?: ReadonlySet<string>;
  readonly hidden?: boolean;
  readonly onPick?: (id: string) => void;
  /** Nom d'un item, écrit sur la carte au survol (souris) et à la sélection. */
  readonly hoverLabel?: (id: string) => string;
  readonly ref?: Ref<MapHandle>;
}

export function GeoMap({ theme, marks, live, dimmed, visible, hidden, onPick, hoverLabel, ref }: Props) {
  const { map: t } = useLanguage().t;
  const svgRef = useRef<SVGSVGElement>(null);
  const selected = selectedOf(marks);
  const note = useItemNote(selected !== undefined && hoverLabel ? hoverLabel(selected) : '');
  const { map, layer, shortcut, credit } = theme;
  const size = map.size;
  const view = useViewBox(svgRef, size);

  const boxOf = (id: string): Box | null => {
    const el = svgRef.current?.querySelector<SVGGraphicsElement>(`[data-id="${id}"]`);
    return el ? el.getBBox() : null;
  };
  const zoomTo = (ids: readonly string[], minW = 160) => {
    const boxes = ids.map(boxOf).filter((b): b is Box => b !== null);
    const target = fitBoxes(boxes, size, minW);
    if (target) view.animateTo(target);
  };
  const reset = () => view.animateTo(fullView(size));
  const zoomBy = (factor: number) => view.animateTo(zoomCenter(view.get(), factor, size));

  useImperativeHandle(ref, () => ({ reset, zoomTo, boxOf }));

  useMapGestures(svgRef, size, view, {
    onPick,
    onHover: (id) => {
      if (hoverLabel) note.hover(id ? hoverLabel(id) : null);
    },
  });

  const cls = ['map', live ? 'live' : '', dimmed ? 'dimmed' : ''].filter(Boolean).join(' ');
  return (
    <div className={['mapwrap', size.w / size.h > 1.4 ? 'wide' : '', map.look === 'planche' ? 'planche' : ''].filter(Boolean).join(' ')} hidden={hidden}>
      <svg ref={svgRef} className={cls} role="img" aria-label={theme.mapLabel}>
        <Suspense fallback={null}>
          <GeoPaths map={map.id} layer={layer} marks={marks} visible={visible} />
        </Suspense>
      </svg>
      <div className="zoom">
        <button type="button" aria-label={t.zoomIn} onClick={() => zoomBy(1 / BUTTON_FACTOR)}>+</button>
        <button type="button" aria-label={t.zoomOut} onClick={() => zoomBy(BUTTON_FACTOR)}>−</button>
        <button type="button" className="txt" aria-label={map.whole.aria} onClick={reset}>{map.whole.label}</button>
        {shortcut && (
          <button type="button" className="txt" aria-label={shortcut.aria} onClick={() => zoomTo(shortcut.ids)}>{shortcut.label}</button>
        )}
      </div>
      <div className="mapnote" ref={note.ref} />
      {credit && <div className="credit">{credit}</div>}
    </div>
  );
}
