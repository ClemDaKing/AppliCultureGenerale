// Pays du monde, communs aux thèmes « Drapeaux » et « Culture générale ».
import data from '../../data/themes/pays.json';
import { acceptedNames, translated } from '../i18n/data';
import { perPack, type LocalePack } from '../i18n/pack';
import { canon, canonFor } from '../normalize';
import type { Continent, CountryItem, GameOptions } from '../types';

export const CONTINENTS: readonly Continent[] = ['Afrique', 'Amérique du Nord', 'Amérique du Sud', 'Asie', 'Europe', 'Océanie'];

function toContinent(s: string): Continent {
  const c = CONTINENTS.find((x) => x === s);
  if (!c) throw new Error(`Continent inconnu : ${s}`);
  return c;
}

/** Données d'origine, en français. */
export const COUNTRIES: readonly CountryItem[] = data.map((p) => ({
  kind: 'country',
  id: p.code,
  code: p.code,
  nom: p.nom,
  continent: toContinent(p.continent),
  capitale: p.capitale,
  alt: p.alt,
  capitaleAlt: p.capitaleAlt,
  ...(p.capitaleNote ? { capitaleNote: p.capitaleNote } : {}),
  monnaie: p.monnaie,
  monnaieAlt: p.monnaieAlt,
}));

export const countriesOf = perPack(({ locale, names }: LocalePack): readonly CountryItem[] => {
  if (!names) return COUNTRIES;
  const rivals = Object.values(names.countries).map((t) => canonFor(locale)(t.nom));
  return COUNTRIES.map((c) => {
    const t = translated(names.countries, c.code, 'pays');
    const { capitaleNote: _french, ...rest } = c;
    return {
      ...rest,
      nom: t.nom,
      alt: acceptedNames(locale, t.nom, t.alt, [c.nom, ...c.alt], rivals),
      capitale: t.capitale,
      capitaleAlt: acceptedNames(locale, t.capitale, t.capitaleAlt, [c.capitale, ...c.capitaleAlt]),
      ...(t.capitaleNote ? { capitaleNote: t.capitaleNote } : {}),
      monnaie: t.monnaie,
      monnaieAlt: acceptedNames(locale, t.monnaie, t.monnaieAlt, [c.monnaie, ...c.monnaieAlt]),
    };
  });
});

/** Pays retenus : tous, ou ceux d'un continent. */
export function countryPool(opts: GameOptions, items: readonly CountryItem[] = COUNTRIES): readonly CountryItem[] {
  return items.filter((c) => opts.continent === 'all' || c.continent === opts.continent);
}

/** Distracteurs plausibles : les pays du même continent parmi ceux retenus. */
export function neighbours(it: CountryItem, opts: GameOptions, items: readonly CountryItem[]): readonly CountryItem[] {
  return countryPool(opts, items).filter((c) => c.continent === it.continent);
}

const SAME_NAME: ReadonlySet<string> = new Set(COUNTRIES.filter((c) => canon(c.capitale) === canon(c.nom)).map((c) => c.code));

/**
 * La capitale porte le nom du pays (Monaco, Djibouti…). Toujours jugé sur les noms français :
 * le nombre de questions, donc le classement, doit être le même dans toutes les langues.
 */
export const capitalNamesCountry = (c: CountryItem): boolean => SAME_NAME.has(c.code);
