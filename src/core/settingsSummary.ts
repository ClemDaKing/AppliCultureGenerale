// Résumé des réglages d'une partie, affiché sur le bouton qui ouvre les réglages : « 10 questions · 4 choix ».
import { assertNever } from './assertNever';
import { FR, type LocalePack } from './i18n/pack';
import { capitalize } from './normalize';
import type { AnyTheme, GameOptions, ThemeSetting } from './types';

function part(setting: ThemeSetting, opts: GameOptions, { engine, texts }: LocalePack): string {
  const t = engine.settings;
  switch (setting) {
    case 'count':
      return opts.count === 'all' ? t.allQuestions : t.questions(opts.count);
    // Réglages des thèmes sur la France, joués en français seulement.
    case 'dom':
      return opts.dom ? 'outre-mer inclus' : 'sans l’outre-mer';
    case 'grands':
      return opts.grands ? 'les 5 grands fleuves' : 'tous les cours d’eau';
    case 'continent':
      return opts.continent === 'all' ? t.world : texts.countries.continents[opts.continent];
    case 'elements':
      return opts.elements === 'all' ? t.allElements : t.firstElements(opts.elements);
    case 'films':
      return t.films[opts.films];
    default:
      return assertNever(setting);
  }
}

/** Réglages du thème dans l'ordre de l'écran, la façon de répondre en deuxième. */
export function settingsSummary(theme: AnyTheme, opts: GameOptions, pack: LocalePack = FR): string {
  const style = pack.engine.styles[opts.style];
  const parts = theme.settings.map((s) => part(s, opts, pack));
  const text = theme.settings[0] === 'count' ? [parts[0], style, ...parts.slice(1)] : [style, ...parts];
  return capitalize(text.join(' · '));
}
