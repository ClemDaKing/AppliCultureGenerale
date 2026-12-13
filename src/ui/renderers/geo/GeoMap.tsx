// Carte interactive (départements ou cours d'eau) : tracés, zoom, survol, clic.
import { Suspense, useImperativeHandle, useRef, type Ref } from 'react';
import { FRANCE_SIZE, PARIS_IDS } from '../../../core/geo';
import { BUTTON_FACTOR, fitBoxes, fullView, zoomCenter, type Box } from '../../../core/viewBox';
import { useMapGestures } from '../../hooks/useMapGestures';
import { useViewBox } from '../../hooks/useViewBox';
import { GeoPaths, type Layer, type Marks } from './GeoPaths';

export interface MapHandle {
  /** Revient à la France entière (animé). */
  reset(): void;
  /** Encadre des items, sans descendre sous `minW` unités de large. */
  zoomTo(ids: readonly string[], minW?: number): void;
  /** Boîte englobante d'un item, s'il est tracé. */
  boxOf(id: string): Box | null;
}

interface Props {
  readonly layer: Layer;
  readonly marks: Marks;
  readonly live: boolean;
  readonly dimmed?: boolean;
  /** Cours d'eau affichés (absent : tous). */
  readonly visible?: ReadonlySet<string>;
  readonly hidden?: boolean;
  readonly onPick?: (id: string) => void;
  /** Texte affiché en bas à gauche au survol (souris). */
  readonly hoverLabel?: (id: string) => string;
  readonly ref?: Ref<MapHandle>;
}

const ARIA: Readonly<Record<Layer, string>> = {
  dep: 'Carte des départements de France métropolitaine',
  riv: 'Carte des fleuves et rivières de France',
};

export function GeoMap({ layer, marks, live, dimmed, visible, hidden, onPick, hoverLabel, ref }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const view = useViewBox(svgRef, FRANCE_SIZE);

  const boxOf = (id: string): Box | null => {
    const el = svgRef.current?.querySelector<SVGGraphicsElement>(`[data-id="${id}"]`);
    return el ? el.getBBox() : null;
  };
  const zoomTo = (ids: readonly string[], minW = 160) => {
    const boxes = ids.map(boxOf).filter((b): b is Box => b !== null);
    const target = fitBoxes(boxes, FRANCE_SIZE, minW);
    if (target) view.animateTo(target);
  };
  const reset = () => view.animateTo(fullView(FRANCE_SIZE));
  const zoomBy = (factor: number) => view.animateTo(zoomCenter(view.get(), factor, FRANCE_SIZE));

  useImperativeHandle(ref, () => ({ reset, zoomTo, boxOf }));

  useMapGestures(svgRef, FRANCE_SIZE, view, {
    onPick,
    onHover: (id) => {
      if (!hoverLabel || !noteRef.current) return;
      noteRef.current.textContent = id ? hoverLabel(id) : '';
    },
  });

  const cls = ['map', live ? 'live' : '', dimmed ? 'dimmed' : ''].filter(Boolean).join(' ');
  return (
    <div className="mapwrap" hidden={hidden}>
      <svg ref={svgRef} className={cls} role="img" aria-label={ARIA[layer]}>
        <Suspense fallback={null}>
          <GeoPaths layer={layer} marks={marks} visible={visible} />
        </Suspense>
      </svg>
      <div className="zoom">
        <button type="button" aria-label="Zoomer" onClick={() => zoomBy(1 / BUTTON_FACTOR)}>+</button>
        <button type="button" aria-label="Dézoomer" onClick={() => zoomBy(BUTTON_FACTOR)}>−</button>
        <button type="button" className="txt" aria-label="Voir toute la France" onClick={reset}>France</button>
        {layer === 'dep' && (
          <button type="button" className="txt" aria-label="Zoomer sur Paris" onClick={() => zoomTo(PARIS_IDS)}>Paris</button>
        )}
      </div>
      <div className="mapnote" ref={noteRef} />
      {layer === 'riv' && <div className="credit">Cours d'eau © contributeurs OpenStreetMap</div>}
    </div>
  );
}
