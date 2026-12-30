import { describe, expect, it } from 'vitest';
import { onlineErrorMessage, type OnlineError } from './services';

const ERRORS: readonly OnlineError[] = [
  'offline', 'wrong-credentials', 'email-in-use', 'invalid-email', 'weak-password', 'too-many-requests',
  'popup-closed', 'popup-blocked', 'requires-recent-login', 'pseudo-taken', 'pseudo-locked', 'refused', 'unknown',
];

describe('onlineErrorMessage', () => {
  it('a un message en français pour chaque erreur', () => {
    const messages = ERRORS.map(onlineErrorMessage);
    for (const m of messages) expect(m.trim()).not.toBe('');
    expect(new Set(messages).size).toBe(ERRORS.length);
  });
});
