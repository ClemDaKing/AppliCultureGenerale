import { describe, expect, it } from 'vitest';
import { canon } from '../normalize';
import { evaluateClick, evaluateTyped } from '../question';
import { BONES, os } from './os';

describe('thème Os du corps', () => {
  it('a des os aux identifiants, noms et descriptions distincts', () => {
    for (const key of [(b: (typeof BONES)[number]) => b.id, (b: (typeof BONES)[number]) => canon(b.nom), (b: (typeof BONES)[number]) => b.desc]) {
      expect(new Set(BONES.map(key)).size).toBe(BONES.length);
    }
  });

  it('ne trahit pas le nom de l’os dans sa description', () => {
    for (const b of BONES) expect(canon(b.desc), b.id).not.toContain(canon(b.nom));
  });

  it('accepte les noms internationaux', () => {
    expect(evaluateTyped(os, { itemId: 'cubitus', kindId: 'osnom' }, 'ulna')?.ok).toBe(true);
    expect(evaluateTyped(os, { itemId: 'perone', kindId: 'osdesc' }, 'fibula')?.ok).toBe(true);
    expect(evaluateTyped(os, { itemId: 'omoplate', kindId: 'osdesc' }, 'scapula')?.ok).toBe(true);
  });

  it('ne confond pas les os de la main et du pied', () => {
    expect(evaluateTyped(os, { itemId: 'carpes', kindId: 'osnom' }, 'Tarses')?.ok).toBe(false);
    expect(evaluateTyped(os, { itemId: 'metatarses', kindId: 'osnom' }, 'Métacarpes')?.ok).toBe(false);
  });

  it('juge un clic sur le squelette', () => {
    expect(evaluateClick(os, { itemId: 'femur', kindId: 'osmap' }, 'femur')?.ok).toBe(true);
    expect(evaluateClick(os, { itemId: 'femur', kindId: 'osmap' }, 'tibia')?.ok).toBe(false);
  });
});
