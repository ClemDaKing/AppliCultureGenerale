// Zones qui défilent dans la page. Visuels plus larges que l'écran (frises, tableau périodique) : recentrage sur un item,
// et bords qui cachent une suite. Listes de révision : ligne à montrer.
import { useEffect, type RefObject } from 'react';

type BoxRef = RefObject<HTMLElement | null>;

/** Fait défiler `box` pour placer `x` (px depuis le début du contenu) au milieu. */
export function centerOn(box: HTMLElement, x: number): void {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.scrollTo({ left: x - box.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
}

/** Recentre le visuel sur l'item `id` (`data-id`) quand il change. */
export function useCenterItem(ref: BoxRef, id: string | undefined): void {
  useEffect(() => {
    const box = ref.current;
    const item = id ? box?.querySelector<HTMLElement>(`[data-id="${id}"]`) : null;
    if (!box || !item || box.scrollWidth <= box.clientWidth) return;
    const b = item.getBoundingClientRect();
    centerOn(box, box.scrollLeft + b.left - box.getBoundingClientRect().left + b.width / 2);
  }, [ref, id]);
}

/**
 * Fait défiler `box`, et elle seule, juste assez pour montrer `item` sous l'en-tête collé.
 * `scrollIntoView` ferait aussi sauter la page : au téléphone, la carte touchée sortait de l'écran.
 */
export function revealIn(box: HTMLElement, item: Element): void {
  const top = box.getBoundingClientRect().top + (box.querySelector('thead')?.offsetHeight ?? 0);
  const { bottom } = box.getBoundingClientRect();
  const r = item.getBoundingClientRect();
  if (r.top < top) box.scrollTop -= top - r.top;
  else if (r.bottom > bottom) box.scrollTop += r.bottom - bottom;
}

/** Appelle `onChange` au montage, puis à chaque défilement ou changement de taille. */
export function useScrollWatch(ref: BoxRef, onChange: (box: HTMLElement) => void): void {
  useEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const run = () => onChange(box);
    run();
    box.addEventListener('scroll', run, { passive: true });
    const sizes = new ResizeObserver(run);
    sizes.observe(box);
    return () => {
      box.removeEventListener('scroll', run);
      sizes.disconnect();
    };
  }, [ref, onChange]);
}

/** Marque les bords qui cachent une suite (`data-before`, `data-after`) : touch.css les estompe. */
function markEdges(box: HTMLElement): void {
  const rest = box.scrollWidth - box.clientWidth;
  box.toggleAttribute('data-before', box.scrollLeft > 1);
  box.toggleAttribute('data-after', box.scrollLeft < rest - 1);
}

export const useScrollEdges = (ref: BoxRef): void => useScrollWatch(ref, markEdges);
