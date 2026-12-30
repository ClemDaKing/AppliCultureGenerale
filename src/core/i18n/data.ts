// Noms traduits des données, reliés aux items français par leur identifiant.
import { canonFor } from '../normalize';
import type { Locale } from './locale';
import type { CityThemeId } from './texts';

export interface Named {
  readonly nom: string;
  /** Autres noms acceptés dans cette langue. */
  readonly alt?: readonly string[];
}
type ById<T> = Readonly<Record<string, T>>;

export interface CountryNames extends Named {
  readonly capitale: string;
  readonly capitaleAlt?: readonly string[];
  readonly capitaleNote?: string;
  readonly monnaie: string;
  readonly monnaieAlt?: readonly string[];
}

/** Traductions des données d'une langue. Les clés sont les identifiants des items français. */
export interface DataNames {
  readonly elements: ById<Named>;
  readonly countries: ById<CountryNames>;
  readonly states: ById<Named & { readonly capitale: string }>;
  /** `label` : nom avec son article si la langue en met un (« le Missouri », « the Missouri »). */
  readonly rivers: ById<Named & { readonly label: string; readonly note: string }>;
  readonly seas: ById<{ readonly label: string; readonly alt?: readonly string[] }>;
  readonly bones: ById<Named & { readonly desc: string }>;
  readonly films: ById<{ readonly titre: string; readonly alt?: readonly string[] }>;
  /** Précisions des dirigeants homonymes, par thème puis par rang (« 2e mandat »). */
  readonly leaders: ById<ById<{ readonly precision: string }>>;
  readonly cities: Readonly<Record<CityThemeId, {
    readonly villes: ById<Named>;
    /** Nom français de la région → nom traduit. */
    readonly regions: ById<string>;
  }>>;
}

/** Traduction d'un item ; une traduction manquante est une erreur, jamais un mélange de langues. */
export function translated<T>(names: ById<T>, id: string, what: string): T {
  const t = names[id];
  if (t === undefined) throw new Error(`Traduction manquante (${what}) : ${id}`);
  return t;
}

/** Réponses acceptées : celles de la langue, puis les noms français et locaux, sans doublon ni répétition de la bonne réponse. */
export function acceptedNames(locale: Locale, right: string, own: readonly string[] | undefined, french: readonly string[]): readonly string[] {
  const canonical = canonFor(locale);
  const seen = new Set([canonical(right), '']);
  return [...(own ?? []), ...french].filter((s) => {
    const key = canonical(s);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
