// Gestes sur la carte, repris du prototype : molette, glisser (seuil de 6 px),
// pincement à deux doigts, clic (sans déplacement) et survol à la souris.
// Sur une carte de villes, un appui choisit la plus proche : leurs zones de clic se chevauchent (Washington et Baltimore…).
import { useEffect, useRef, type RefObject } from 'react';
import { DRAG_THRESHOLD, MOUSE_RADIUS, nearestPoint, TOUCH_RADIUS, WHEEL_FACTOR, zoomAround, type Point, type Size, type ViewBox } from '../../core/viewBox';
import type { ViewBoxApi } from './useViewBox';

export interface GestureHandlers {
  onPick?: (id: string) => void;
  onHover?: (id: string | null) => void;
}

/** Identifiant de l'item sous la cible (`data-id`), s'il y en a un. */
function idOf(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest<SVGElement>('[data-id]');
  return el?.dataset.id ?? null;
}

/** Villes de la carte (`.pt`) et leur position, en unités de la carte. */
function pointsOf(svg: SVGSVGElement): [string, Point][] {
  return [...svg.querySelectorAll<SVGGElement>('.pt[data-id]')].map((el) => {
    const { x, y } = el.getBBox();
    return [el.dataset.id ?? '', { x, y }];
  });
}

interface Drag {
  readonly x: number;
  readonly y: number;
  readonly vb: ViewBox;
  /** Échelle écran → SVG. */
  readonly k: number;
  readonly target: EventTarget | null;
}

export function useMapGestures(
  svgRef: RefObject<SVGSVGElement | null>, size: Size, view: ViewBoxApi, handlers: GestureHandlers,
): void {
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const toSvg = (cx: number, cy: number): Point => {
      const m = svg.getScreenCTM();
      return m ? new DOMPoint(cx, cy).matrixTransform(m.inverse()) : { x: cx, y: cy };
    };
    const scale = () => svg.getScreenCTM()?.a ?? 1;
    /** Item visé : la ville la plus proche, sinon l'item sous la cible. */
    const itemAt = (at: Point, pointerType: string, target: EventTarget | null) => {
      const radius = (pointerType === 'mouse' ? MOUSE_RADIUS : TOUCH_RADIUS) / scale();
      return nearestPoint(toSvg(at.x, at.y), pointsOf(svg), radius) ?? idOf(target);
    };
    const ptrs = new Map<number, Point>();
    let drag: Drag | null = null;
    let pinch: { d: number; vb: ViewBox; p: Point } | null = null;
    let moved = false;
    const two = (): [Point, Point] | null => {
      const [a, b] = [...ptrs.values()];
      return a && b ? [a, b] : null;
    };
    const dist = () => { const t = two(); return t ? Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) : 0; };
    const mid = () => { const t = two(); return t ? { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 } : { x: 0, y: 0 }; };

    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      view.cancel();
      view.set(zoomAround(toSvg(e.clientX, e.clientY), e.deltaY > 0 ? WHEEL_FACTOR : 1 / WHEEL_FACTOR, view.get(), size));
    };
    const down = (e: PointerEvent) => {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      view.cancel();
      if (ptrs.size === 1) {
        drag = { x: e.clientX, y: e.clientY, vb: view.get(), k: scale(), target: e.target };
        moved = false;
      } else if (ptrs.size === 2) {
        const m = mid();
        pinch = { d: dist(), vb: view.get(), p: toSvg(m.x, m.y) };
        moved = true;
      }
    };
    const move = (e: PointerEvent) => {
      if (!ptrs.has(e.pointerId)) {
        if (e.pointerType === 'mouse') latest.current.onHover?.(itemAt({ x: e.clientX, y: e.clientY }, e.pointerType, e.target));
        return;
      }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && ptrs.size === 2) {
        view.set(zoomAround(pinch.p, pinch.d / Math.max(dist(), 1), pinch.vb, size));
      } else if (drag && ptrs.size === 1) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (!moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
          moved = true;
          svg.setPointerCapture(e.pointerId);
        }
        if (moved) view.set({ w: drag.vb.w, x: drag.vb.x - dx / drag.k, y: drag.vb.y - dy / drag.k });
      }
    };
    const end = (e: PointerEvent) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (ptrs.size === 0) {
        if (drag && e.type === 'pointerup' && !moved) {
          const id = itemAt(drag, e.pointerType, drag.target);
          if (id) latest.current.onPick?.(id);
        }
        drag = null;
        pinch = null;
      } else if (ptrs.size === 1) {
        const [p] = ptrs.values();
        pinch = null;
        if (p) drag = { x: p.x, y: p.y, vb: view.get(), k: scale(), target: svg };
      }
    };
    const leave = () => latest.current.onHover?.(null);

    svg.addEventListener('wheel', wheel, { passive: false });
    svg.addEventListener('pointerdown', down);
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('pointerleave', leave);
    return () => {
      svg.removeEventListener('wheel', wheel);
      svg.removeEventListener('pointerdown', down);
      svg.removeEventListener('pointermove', move);
      svg.removeEventListener('pointerup', end);
      svg.removeEventListener('pointercancel', end);
      svg.removeEventListener('pointerleave', leave);
    };
  }, [svgRef, size, view]);
}
