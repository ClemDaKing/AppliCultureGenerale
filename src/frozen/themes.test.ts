// Filet de sécurité du passage au multilingue : le contenu français de chaque thème ne doit pas changer d'un caractère.
// Une différence est une régression, sauf changement voulu du contenu : relire alors le diff, puis `npx vitest run -u src/frozen`.
import { describe, expect, it } from 'vitest';
import { formatDuration, rankLabel } from '../core/online/leaderboard';
import { boardLabel, boardsOf } from '../core/online/formats';
import { pseudoMessage } from '../core/online/pseudo';
import type { OnlineError } from '../core/online/services';
import { engine } from '../core/i18n/fr/engine';
import { DEFAULT_OPTIONS } from '../core/options';
import { registry } from '../core/registry';
import { endMessage } from '../core/session';
import { settingsSummary } from '../core/settingsSummary';
import type { GameOptions } from '../core/types';
import { dumpTheme } from './dump';

const VARIANTS: readonly GameOptions[] = [
  DEFAULT_OPTIONS,
  { ...DEFAULT_OPTIONS, count: 'all', style: 'type', dom: false, grands: true, continent: 'Afrique', elements: 36, films: 'fr' },
  { ...DEFAULT_OPTIONS, count: 20, continent: 'Amérique du Nord', elements: 'all', films: 'etranger' },
  { ...DEFAULT_OPTIONS, films: 'primes' },
];

const ERRORS: readonly OnlineError[] = [
  'offline', 'wrong-credentials', 'email-in-use', 'invalid-email', 'weak-password', 'too-many-requests', 'popup-closed',
  'popup-blocked', 'requires-recent-login', 'pseudo-taken', 'pseudo-locked', 'refused', 'unknown',
];

describe('contenu français figé', () => {
  it.each(registry.list().map((t) => [t.id, t] as const))('thème %s', async (id, theme) => {
    await expect(dumpTheme(theme)).toMatchFileSnapshot(`./fr/themes/${id}.txt`);
  });

  it('catégories, réglages et messages du moteur', async () => {
    const lines = [
      ...registry.categories().map((c) => `${c.id} : ${c.label} : ${c.themes.map((t) => t.id).join(' ')}`),
      ...registry.list().flatMap((t) => VARIANTS.map((o) => `${t.id} : ${settingsSummary(t, o)}`)),
      ...registry.list().flatMap((t) => t.modes.slice(0, 2).flatMap((m) => boardsOf(t, m).map((b) => `${b.id} : ${boardLabel(b)}`))),
      ...engine.cheers,
      ...[1, 0.8, 0.5, 0].map((pct) => endMessage(pct)),
      ...(['review', 'replay', 'resumed', 'settings', 'count'] as const).map((r) => engine.unranked[r]),
      ...(['short', 'long', 'chars', 'forbidden'] as const).map((p) => pseudoMessage(p)),
      ...ERRORS.map((e) => engine.errors[e]),
      ...[900, 42_500, 59_960, 187_000].map(formatDuration),
      ...[1, 2, 3, 11, 21].map(rankLabel),
    ];
    await expect(`${lines.join('\n')}\n`).toMatchFileSnapshot('./fr/moteur.txt');
  });
});
