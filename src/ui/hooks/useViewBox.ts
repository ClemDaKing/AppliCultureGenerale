// Vue courante de la carte, appliquée directement à l'attribut `viewBox` (sans rendu React),
// avec animation de 350 ms, sauf si l'utilisateur préfère réduire les animations.
import { useCallback, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import {
  clampViewBox, fullView, interpolate, isWhole, viewBoxAttr, ZOOM_DURATION, type Size, type ViewBox,
} from '../../core/viewBox';

export interface ViewBoxApi {
  get(): ViewBox;
  /** Applique une vue immédiatement (bornée). */
  set(v: ViewBox): void;
  /** Anime jusqu'à une vue (bornée). */
  animateTo(v: ViewBox): void;
  /** Interrompt l'animation en cours. */
  cancel(): void;
}

function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useViewBox(svgRef: RefObject<SVGSVGElement | null>, size: Size): ViewBoxApi {
  const vb = useRef<ViewBox>(fullView(size));
  const frame = useRef(0);
  const reduce = useRef(prefersReducedMotion());

  const set = useCallback((v: ViewBox) => {
    vb.current = clampViewBox(v, size);
    const svg = svgRef.current;
    svg?.setAttribute('viewBox', viewBoxAttr(vb.current, size));
    // Carte entière : rien à déplacer, le doigt fait défiler la page (touch.css).
    svg?.toggleAttribute('data-whole', isWhole(vb.current, size));
  }, [svgRef, size]);

  const cancel = useCallback(() => cancelAnimationFrame(frame.current), []);

  const animateTo = useCallback((v: ViewBox) => {
    const to = clampViewBox(v, size);
    const from = vb.current;
    cancel();
    if (reduce.current) {
      set(to);
      return;
    }
    const t0 = performance.now();
    const step = (t: number) => {
      const k = (t - t0) / ZOOM_DURATION;
      set(interpolate(from, to, k));
      if (k < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [size, set, cancel]);

  useLayoutEffect(() => {
    set(vb.current);
    return cancel;
  }, [set, cancel]);

  return useMemo(() => ({ get: () => vb.current, set, animateTo, cancel }), [set, animateTo, cancel]);
}
