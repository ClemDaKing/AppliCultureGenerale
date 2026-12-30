// Registre des thèmes : chaque thème est déclaré une seule fois, ici.
// L'UI construit onglets, modes et révision à partir de ce registre.
import { FR, type LocalePack } from './i18n/pack';
import { makeChanceliers } from './themes/chanceliers';
import { chansons } from './themes/chansons';
import { makeCinema } from './themes/cinema';
import { makeCulture } from './themes/culture';
import { departements } from './themes/departements';
import { makeDrapeaux } from './themes/drapeaux';
import { makeEtats } from './themes/etats';
import { makeFleuvesUs } from './themes/fleuvesUs';
import { institutions } from './themes/institutions';
import { makeOs } from './themes/os';
import { presidents } from './themes/presidents';
import { makePresidentsUs } from './themes/presidentsUs';
import { rivieres } from './themes/rivieres';
import { rois } from './themes/rois';
import { makeTableau } from './themes/tableau';
import { CITY_THEMES } from './themes/villes';
import { CATEGORIES, type Category, type Mode, type Theme } from './types';

export class ThemeRegistry {
  private readonly themes = new Map<string, Theme>();

  constructor(private readonly labels: Readonly<Record<Category, string>> = FR.texts.categories) {}

  /** Enregistre un thème ; refuse un identifiant de thème ou de mode déjà pris. */
  register(theme: Theme): this {
    if (this.themes.has(theme.id)) throw new Error(`Thème déjà enregistré : ${theme.id}`);
    for (const m of theme.modes) {
      if (this.findMode(m.id)) throw new Error(`Mode déjà enregistré : ${m.id}`);
      for (const k of m.kinds) {
        if (!(k in theme.kinds)) throw new Error(`Type de question inconnu dans ${m.id} : ${k}`);
      }
    }
    this.themes.set(theme.id, theme);
    return this;
  }

  get(id: string): Theme {
    const theme = this.themes.get(id);
    if (!theme) throw new Error(`Thème inconnu : ${id}`);
    return theme;
  }

  has(id: string): boolean {
    return this.themes.has(id);
  }

  /** Thèmes dans l'ordre d'enregistrement (ordre des onglets). */
  list(): readonly Theme[] {
    return [...this.themes.values()];
  }

  /** Catégories qui ont au moins un thème, dans l'ordre de `CATEGORIES`, avec leurs thèmes. */
  categories(): readonly { readonly id: Category; readonly label: string; readonly themes: readonly Theme[] }[] {
    return CATEGORIES.map((id) => ({ id, label: this.labels[id], themes: this.list().filter((t) => t.category === id) })).filter((c) => c.themes.length > 0);
  }

  /** Retrouve un mode et son thème à partir de l'identifiant du mode. */
  findMode(modeId: string): { readonly theme: Theme; readonly mode: Mode } | undefined {
    for (const theme of this.themes.values()) {
      const mode = theme.modes.find((m) => m.id === modeId);
      if (mode) return { theme, mode };
    }
    return undefined;
  }
}

/**
 * Thèmes dans l'ordre d'affichage. Une fonction : thème universel, traduit dans chaque langue.
 * Un thème tout fait : il n'existe que dans sa langue (thèmes sur la France).
 */
const THEMES: readonly (Theme | ((pack: LocalePack) => Theme))[] = [
  departements, rivieres, makeEtats, makeFleuvesUs, ...CITY_THEMES, makeDrapeaux, makeTableau, makeOs,
  presidents, makePresidentsUs, makeChanceliers, rois, institutions, makeCulture, makeCinema, chansons,
];

/** Registre d'une langue : les thèmes universels traduits, plus ceux propres à cette langue. */
export function createRegistry(pack: LocalePack): ThemeRegistry {
  const themes = THEMES.map((t) => (typeof t === 'function' ? t(pack) : t)).filter((t) => t.locale === pack.locale);
  return themes.reduce((r, t) => r.register(t), new ThemeRegistry(pack.texts.categories));
}

/** Registre français, référence des classements et des règles du serveur. */
export const registry = createRegistry(FR);
