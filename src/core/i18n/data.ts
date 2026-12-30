// Noms traduits des données, reliés aux items français par leur identifiant.
import { canonFor, isClose } from '../normalize';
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
  /** Personnes dont le nom change, par nom français (« Andreï Tarkovski »), et liaison entre deux noms (« and »). */
  readonly people: {
    readonly and: string;
    readonly names: ById<string>;
    /** Autres façons de nommer un duo, par nom français : « Coen brothers ». */
    readonly teams: ById<readonly string[]>;
  };
  /** Dirigeants homonymes, par thème puis par rang : précision (« 2e mandat »), nom court (« Bush père ») et autres noms acceptés. */
  readonly leaders: ById<ById<{ readonly precision?: string; readonly court?: string; readonly alt?: readonly string[] }>>;
  readonly cities: Readonly<Record<CityThemeId, {
    readonly villes: ById<Named>;
    /** Par nom français de la région. */
    readonly regions: ById<Named>;
  }>>;
}

/** Traduction d'un item ; une traduction manquante est une erreur, jamais un mélange de langues. */
export function translated<T>(names: ById<T>, id: string, what: string): T {
  const t = names[id];
  if (t === undefined) throw new Error(`Traduction manquante (${what}) : ${id}`);
  return t;
}

/**
 * Réponses acceptées : celles de la langue, puis les noms français et locaux, sans doublon ni répétition de la bonne réponse.
 * `rivals` : formes canoniques des autres réponses possibles. Un nom français trop proche de l'une d'elles est écarté :
 * avec « Chine » accepté pour la Chine, « Chile » passerait pour une faute de frappe.
 */
export function acceptedNames(
  locale: Locale, right: string, own: readonly string[] | undefined, french: readonly string[], rivals: readonly string[] = [],
): readonly string[] {
  const canonical = canonFor(locale);
  const expected = canonical(right);
  const seen = new Set([expected, '']);
  const ambiguous = (key: string) => rivals.some((r) => r !== expected && (r === key || isClose(key, r)));
  return [...(own ?? []), ...french.filter((s) => !ambiguous(canonical(s)))].filter((s) => {
    const key = canonical(s);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
