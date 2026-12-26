// Registre des thèmes : chaque thème est déclaré une seule fois, ici.
// L'UI construit onglets, modes et révision à partir de ce registre.
import { departements } from './themes/departements';
import { chansons } from './themes/chansons';
import { cinema } from './themes/cinema';
import { culture } from './themes/culture';
import { drapeaux } from './themes/drapeaux';
import { chanceliers } from './themes/chanceliers';
import { presidents } from './themes/presidents';
import { presidentsUs } from './themes/presidentsUs';
import { etats } from './themes/etats';
import { os } from './themes/os';
import { fleuvesUs } from './themes/fleuvesUs';
import { villesDe, villesEs, villesFr, villesIt, villesUk, villesUs } from './themes/villes';
import { rivieres } from './themes/rivieres';
import { rois } from './themes/rois';
import { institutions } from './themes/institutions';
import { tableau } from './themes/tableau';
import { CATEGORIES, type Category, type Mode, type Theme } from './types';

export class ThemeRegistry {
  private readonly themes = new Map<string, Theme>();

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
    return CATEGORIES.map((c) => ({ ...c, themes: this.list().filter((t) => t.category === c.id) })).filter((c) => c.themes.length > 0);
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

/** Registre de l'application. */
export const registry = new ThemeRegistry().register(departements).register(rivieres).register(etats).register(fleuvesUs).register(villesFr).register(villesEs).register(villesDe).register(villesIt).register(villesUk).register(villesUs).register(drapeaux).register(tableau).register(os).register(presidents).register(presidentsUs).register(chanceliers).register(rois).register(institutions).register(culture).register(cinema).register(chansons);
