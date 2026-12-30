import { describe, expect, it } from 'vitest';
import {
  clampViewBox, fitBoxes, fullView, interpolate, isSmall, isWhole, nearestPoint, viewBoxAttr, zoomAround, zoomCenter,
} from './viewBox';

const SIZE = { w: 1000, h: 963 };

describe('clampViewBox', () => {
  it('ramène à la vue entière au-delà de la largeur de la carte', () => {
    expect(clampViewBox({ x: 50, y: 50, w: 2000 }, SIZE)).toEqual(fullView(SIZE));
  });

  it('limite le zoom à × 12', () => {
    expect(clampViewBox({ x: 100, y: 100, w: 10 }, SIZE).w).toBeCloseTo(1000 / 12);
  });

  it('laisse sortir la vue de 30 % au plus', () => {
    const v = clampViewBox({ x: -500, y: 2000, w: 100 }, SIZE);
    expect(v.x).toBeCloseTo(-30);
    expect(v.y).toBeCloseTo(963 - 96.3 * 0.7);
  });
});

describe('zooms', () => {
  it('zoomAround garde le point visé immobile', () => {
    const p = { x: 400, y: 300 };
    const v = zoomAround(p, 0.5, fullView(SIZE), SIZE);
    expect(v.w).toBe(500);
    expect((p.x - v.x) / v.w).toBeCloseTo(p.x / 1000);
  });

  it('zoomCenter garde le centre', () => {
    const v = zoomCenter(fullView(SIZE), 1 / 1.6, SIZE);
    expect(v.w).toBeCloseTo(625);
    expect(v.x + v.w / 2).toBeCloseTo(500);
  });

  it('fitBoxes encadre les boîtes avec une largeur minimale', () => {
    expect(fitBoxes([], SIZE)).toBeNull();
    const v = fitBoxes([{ x: 100, y: 100, width: 10, height: 10 }], SIZE, 200);
    expect(v?.w).toBe(200);
    expect(v?.x).toBe(5);
    const big = fitBoxes([{ x: 0, y: 0, width: 200, height: 10 }, { x: 300, y: 0, width: 100, height: 10 }], SIZE);
    expect(big?.w).toBe(600);
  });
});

describe('animation et attribut', () => {
  it('interpolate va du départ à l’arrivée', () => {
    const a = { x: 0, y: 0, w: 1000 };
    const b = { x: 100, y: 50, w: 200 };
    expect(interpolate(a, b, 0)).toEqual(a);
    expect(interpolate(a, b, 1)).toEqual(b);
    expect(interpolate(a, b, 0.5).w).toBeLessThan(600);
  });

  it('isSmall repère les petites zones', () => {
    expect(isSmall({ x: 0, y: 0, width: 20, height: 59 })).toBe(true);
    expect(isSmall({ x: 0, y: 0, width: 20, height: 60 })).toBe(false);
  });

  it('viewBoxAttr garde les proportions', () => {
    expect(viewBoxAttr(fullView(SIZE), SIZE)).toBe('0 0 1000 963');
  });
});

describe('isWhole', () => {
  it('distingue la carte entière d’une vue zoomée', () => {
    expect(isWhole(fullView(SIZE), SIZE)).toBe(true);
    expect(isWhole({ x: 0, y: 0, w: 999.9999 }, SIZE)).toBe(true);
    expect(isWhole(zoomCenter(fullView(SIZE), 1 / 1.6, SIZE), SIZE)).toBe(false);
  });
});

describe('nearestPoint', () => {
  const points = [['mayence', { x: 100, y: 100 }], ['wiesbaden', { x: 110, y: 100 }]] as const;

  it('choisit le plus proche, quel que soit l’ordre', () => {
    expect(nearestPoint({ x: 104, y: 100 }, points, 22)).toBe('mayence');
    expect(nearestPoint({ x: 106, y: 100 }, points, 22)).toBe('wiesbaden');
    expect(nearestPoint({ x: 106, y: 100 }, [...points].reverse(), 22)).toBe('wiesbaden');
  });

  it('accepte un point juste à la limite, et rien au-delà', () => {
    expect(nearestPoint({ x: 78, y: 100 }, points, 22)).toBe('mayence');
    expect(nearestPoint({ x: 77, y: 100 }, points, 22)).toBeNull();
    expect(nearestPoint({ x: 100, y: 100 }, [], 22)).toBeNull();
  });
});
