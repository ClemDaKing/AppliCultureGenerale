import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS } from './options';
import { registry } from './registry';
import { settingsSummary } from './settingsSummary';

describe('settingsSummary', () => {
  it('résume les réglages par défaut des départements', () => {
    expect(settingsSummary(registry.get('dep'), DEFAULT_OPTIONS)).toBe('10 questions · 4 choix · outre-mer inclus');
  });

  it('suit les réglages modifiés', () => {
    const opts = { ...DEFAULT_OPTIONS, count: 'all' as const, style: 'type' as const, dom: false };
    expect(settingsSummary(registry.get('dep'), opts)).toBe('Toutes les questions · réponse tapée · sans l’outre-mer');
  });

  it('donne un résumé pour chaque thème, sans partie vide', () => {
    for (const theme of registry.list()) {
      const text = settingsSummary(theme, DEFAULT_OPTIONS);
      expect(text.length, theme.id).toBeGreaterThan(0);
      expect(text, theme.id).not.toMatch(/· ·|undefined/);
    }
  });
});
