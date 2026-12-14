import { describe, expect, it } from 'vitest';
import { evaluateTyped } from '../question';
import { fleuvesUs, US_RIVERS, usDestLabel } from './fleuvesUs';

const riv = (key: string) => {
  const r = US_RIVERS.find((x) => x.key === key);
  if (!r) throw new Error(key);
  return r;
};

describe('thème Fleuves américains', () => {
  it('a des clés uniques et des destinations connues', () => {
    expect(new Set(US_RIVERS.map((r) => r.key)).size).toBe(US_RIVERS.length);
    for (const r of US_RIVERS) expect(() => usDestLabel(r), r.key).not.toThrow();
  });

  it('distingue fleuves et rivières', () => {
    expect(riv('mississippi').fleuve).toBe(true);
    expect(riv('missouri').fleuve).toBe(false);
    expect(usDestLabel(riv('missouri'))).toBe('le Mississippi');
    expect(usDestLabel(riv('colorado'))).toBe('le golfe de Californie');
  });

  it('trace les grands fleuves par-dessus les rivières', () => {
    if (fleuvesUs.layer.kind !== 'line') throw new Error('couche de lignes attendue');
    const { order } = fleuvesUs.layer;
    expect(order.indexOf('mississippi')).toBeGreaterThan(order.indexOf('wabash'));
    expect(order).toHaveLength(US_RIVERS.length);
  });

  it('accepte le nom court de la destination', () => {
    expect(evaluateTyped(fleuvesUs, { itemId: 'mississippi', kindId: 'fudest' }, 'golfe du Mexique')?.ok).toBe(true);
    expect(evaluateTyped(fleuvesUs, { itemId: 'columbia', kindId: 'fudest' }, 'Pacifique')?.ok).toBe(true);
    expect(evaluateTyped(fleuvesUs, { itemId: 'snake', kindId: 'fudest' }, 'Colorado')?.ok).toBe(false);
  });
});
