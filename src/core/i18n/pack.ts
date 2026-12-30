// Une langue prête à l'emploi : ses textes (thèmes, moteur, écrans) et, sauf en français, les noms traduits des données.
import type { DataNames } from './data';
import { engine, texts, ui } from './fr';
import type { Locale } from './locale';
import type { EngineTexts, ThemeTexts, UiTexts } from './texts';

export interface LocalePack {
  readonly locale: Locale;
  readonly texts: ThemeTexts;
  readonly engine: EngineTexts;
  readonly ui: UiTexts;
  /** `null` en français : les données sont écrites dans cette langue. */
  readonly names: DataNames | null;
  /** Thèmes dont les données sont traduites, pendant la préparation d'une langue. Absent : tous. */
  readonly ready?: readonly string[];
}

export const FR: LocalePack = { locale: 'fr', texts, engine, ui, names: null };

/** Construit une valeur une seule fois par langue (un thème, sa liste d'items…). */
export function perPack<T>(make: (pack: LocalePack) => T): (pack: LocalePack) => T {
  const cache = new WeakMap<LocalePack, { readonly value: T }>();
  return (pack) => {
    const known = cache.get(pack);
    if (known) return known.value;
    const value = make(pack);
    cache.set(pack, { value });
    return value;
  };
}
