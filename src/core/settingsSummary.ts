// Résumé des réglages d'une partie, affiché sur le bouton qui ouvre les réglages : « 10 questions · 4 choix ».
import { assertNever } from './assertNever';
import type { AnyTheme, GameOptions, ThemeSetting } from './types';

function part(setting: ThemeSetting, opts: GameOptions): string {
  switch (setting) {
    case 'count':
      return opts.count === 'all' ? 'toutes les questions' : `${opts.count} questions`;
    case 'dom':
      return opts.dom ? 'outre-mer inclus' : 'sans l’outre-mer';
    case 'grands':
      return opts.grands ? 'les 5 grands fleuves' : 'tous les cours d’eau';
    case 'continent':
      return opts.continent === 'all' ? 'monde entier' : opts.continent;
    case 'elements':
      return opts.elements === 'all' ? 'tous les éléments' : `les ${opts.elements} premiers éléments`;
    default:
      return assertNever(setting);
  }
}

/** Réglages du thème dans l'ordre de l'écran, la façon de répondre en deuxième. */
export function settingsSummary(theme: AnyTheme, opts: GameOptions): string {
  const style = opts.style === 'qcm' ? '4 choix' : 'réponse tapée';
  const parts = theme.settings.map((s) => part(s, opts));
  const text = theme.settings[0] === 'count' ? [parts[0], style, ...parts.slice(1)] : [style, ...parts];
  const joined = text.join(' · ');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}
