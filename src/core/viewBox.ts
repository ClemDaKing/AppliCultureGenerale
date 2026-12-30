// Géométrie du zoom et du déplacement de la carte, en calculs purs (repris du prototype).
// L'UI applique le résultat à l'attribut `viewBox` du SVG.

export interface ViewBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
}

export interface Size {
  readonly w: number;
  readonly h: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Durée de l'animation de zoom, en millisecondes. */
export const ZOOM_DURATION = 350;
/** Facteurs de zoom : boutons + / −, et un cran de molette. */
export const BUTTON_FACTOR = 1.6;
export const WHEEL_FACTOR = 1.18;
/** Déplacement minimal (px) avant qu'un appui devienne un glisser plutôt qu'un clic. */
export const DRAG_THRESHOLD = 6;

/** Vue entière. */
export const fullView = (size: Size): ViewBox => ({ x: 0, y: 0, w: size.w });

const clampWidth = (w: number, size: Size): number => Math.max(size.w / 12, Math.min(size.w, w));

/** Hauteur de la vue, à proportions constantes. */
export const viewHeight = (v: ViewBox, size: Size): number => (v.w * size.h) / size.w;

/** Limite le zoom (× 12 au plus) et le déplacement (30 % de marge hors carte). */
export function clampViewBox(v: ViewBox, size: Size): ViewBox {
  const w = clampWidth(v.w, size);
  const h = (w * size.h) / size.w;
  if (w >= size.w) return { x: 0, y: 0, w: size.w };
  return {
    w,
    x: Math.max(-w * 0.3, Math.min(size.w - w * 0.7, v.x)),
    y: Math.max(-h * 0.3, Math.min(size.h - h * 0.7, v.y)),
  };
}

/** Zoom autour d'un point fixe (molette, pincement). */
export function zoomAround(p: Point, factor: number, base: ViewBox, size: Size): ViewBox {
  const w = clampWidth(base.w * factor, size);
  const r = w / base.w;
  return clampViewBox({ w, x: p.x - (p.x - base.x) * r, y: p.y - (p.y - base.y) * r }, size);
}

/** Cible d'un zoom centré (boutons + / −). */
export function zoomCenter(v: ViewBox, factor: number, size: Size): ViewBox {
  const cx = v.x + v.w / 2;
  const cy = v.y + viewHeight(v, size) / 2;
  const w = clampWidth(v.w * factor, size);
  return { w, x: cx - w / 2, y: cy - (w * size.h) / size.w / 2 };
}

/** Vue qui encadre des boîtes avec 50 % de marge, sans descendre sous `minW` de large. */
export function fitBoxes(boxes: readonly Box[], size: Size, minW = 160): ViewBox | null {
  if (boxes.length === 0) return null;
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.width));
  const y1 = Math.max(...boxes.map((b) => b.y + b.height));
  const w = Math.max(minW, (x1 - x0) * 1.5, ((y1 - y0) * 1.5 * size.w) / size.h);
  return { w, x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - (w * size.h) / size.w / 2 };
}

/** Étape d'animation : `k` de 0 à 1, avec un ralenti cubique en fin de course. */
export function interpolate(from: ViewBox, to: ViewBox, k: number): ViewBox {
  const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e };
}

/** Une petite zone (moins de 60 unités de côté) justifie un zoom automatique après une erreur. */
export const isSmall = (b: Box): boolean => b.width < 60 && b.height < 60;

/** La carte est affichée en entier (aucun zoom), à l'arrondi près : une animation peut finir à 999,9999. */
export const isWhole = (v: ViewBox, size: Size): boolean => v.w >= size.w * 0.999;

/** Rayon (px à l'écran) dans lequel un appui choisit le point le plus proche : au doigt, et à la souris (zone de clic `.hit` de points.css). */
export const TOUCH_RADIUS = 22;
export const MOUSE_RADIUS = 11;

/** Point le plus proche de `p`, à `radius` au plus ; `null` s'il n'y en a pas. */
export function nearestPoint(p: Point, points: Iterable<readonly [id: string, at: Point]>, radius: number): string | null {
  let best: string | null = null;
  let limit = radius;
  for (const [id, at] of points) {
    const d = Math.hypot(at.x - p.x, at.y - p.y);
    if (d < limit || (best === null && d === limit)) {
      best = id;
      limit = d;
    }
  }
  return best;
}

/** Valeur de l'attribut `viewBox`. */
export const viewBoxAttr = (v: ViewBox, size: Size): string => `${v.x} ${v.y} ${v.w} ${viewHeight(v, size)}`;
