import { describe, expect, it } from 'vitest';
import { engine } from '../i18n/fr/engine';
import type { OnlineError } from './services';

const ERRORS: readonly OnlineError[] = [
  'offline', 'wrong-credentials', 'email-in-use', 'invalid-email', 'weak-password', 'too-many-requests',
  'popup-closed', 'popup-blocked', 'requires-recent-login', 'pseudo-taken', 'pseudo-locked', 'refused', 'unknown',
];

describe('erreurs en ligne', () => {
  it('ont chacune un message en français', () => {
    const messages = ERRORS.map((e) => engine.errors[e]);
    for (const m of messages) expect(m.trim()).not.toBe('');
    expect(new Set(messages).size).toBe(ERRORS.length);
  });
});
