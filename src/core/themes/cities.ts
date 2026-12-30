// Fabrique des cartes muettes des villes (typologie geo-map, couche de points) :
// placer la ville, nommer le point allumé, retrouver sa région. Un thème par pays.
import { CITY_MAPS } from '../geo';
import { acceptedNames, translated } from '../i18n/data';
import type { LocalePack } from '../i18n/pack';
import type { CityThemeId } from '../i18n/texts';
import { canonFor } from '../normalize';
import type { CityItem, GeoMapTheme, QuestionKind, Subject } from '../types';

/** Contenu d'un fichier `villes-<pays>.json`. */
export interface CityData {
  readonly regions: readonly string[];
  readonly villes: readonly {
    readonly id: string;
    readonly nom: string;
    readonly alt: readonly string[];
    readonly region: string;
    readonly statut?: string;
    readonly lat: number;
    readonly lon: number;
  }[];
}

export interface CityConfig {
  readonly id: CityThemeId;
  /** Préfixe des identifiants de mode (records `dep:best:<mode>`). */
  readonly prefix: string;
  readonly data: CityData;
  /** Villes cadrées par le bouton de zoom supplémentaire. */
  readonly shortcutIds?: readonly string[];
}

const text = (t: string): Subject => ({ kind: 'text', text: t });

/** Mots sans accents ni ponctuation, séparés par une espace. */
const words = (s: string) => ` ${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

/**
 * La ville porte le nom de sa région (Berlin, Communauté de Madrid, Oklahoma City…) : question trop facile.
 * À juger sur les noms français : le nombre de questions doit être le même dans toutes les langues.
 */
export function namedAfterRegion(it: CityItem): boolean {
  const city = words(it.nom);
  const region = words(it.region);
  return region.includes(city) || city.includes(region);
}

const byName = (locale: string) => (a: CityItem, b: CityItem) => a.nom.localeCompare(b.nom, locale);

export function toCities(data: CityData): readonly CityItem[] {
  return data.villes
    .map((v): CityItem => {
      const base = { kind: 'ville' as const, id: v.id, nom: v.nom, alt: v.alt, region: v.region, lat: v.lat, lon: v.lon };
      return v.statut === 'capitale' || v.statut === 'chef-lieu' ? { ...base, statut: v.statut } : base;
    })
    .sort(byName('fr'));
}

export function makeCitiesTheme(cfg: CityConfig, pack: LocalePack): GeoMapTheme<CityItem> {
  const { questions: q, modes, review, ...t } = pack.texts.cities[cfg.id];
  const { prefix: p } = cfg;
  const { locale } = pack;
  const names = pack.names?.cities[cfg.id];
  const french = toCities(cfg.data);
  const tooEasy = new Set(french.filter(namedAfterRegion).map((c) => c.id));

  const regionName = (r: string) => (names ? translated(names.regions, r, cfg.id).nom : r);
  const items = !names ? french : french.map((c): CityItem => {
    const own = translated(names.villes, c.id, cfg.id);
    return { ...c, nom: own.nom, alt: acceptedNames(locale, own.nom, own.alt, [c.nom, ...c.alt]), region: regionName(c.region) };
  }).sort(byName(locale));
  const regionAlt = new Map(names ? cfg.data.regions.map((r) => [regionName(r), acceptedNames(locale, regionName(r), names.regions[r]?.alt, [r])]) : []);
  const example = items.find((c) => c.statut === 'chef-lieu' && !tooEasy.has(c.id)) ?? items[0];

  const kinds: Readonly<Record<string, QuestionKind<CityItem>>> = {
    [`${p}map`]: { label: q.map, map: 'show', help: t.help.map, answer: { kind: 'click' }, subject: (c) => text(c.nom) },
    [`${p}nom`]: {
      label: q.nom, map: 'lit', help: t.help.nom,
      subject: () => ({ kind: 'none' }),
      answer: {
        kind: 'text', exact: false, placeholder: t.cityPlaceholder,
        right: (c) => c.nom, alt: (c) => c.alt, pool: () => items.map((c) => c.nom),
      },
    },
    [`${p}reg`]: {
      label: q.region, map: 'none', help: '',
      subject: (c) => text(c.nom),
      eligible: (c) => !tooEasy.has(c.id),
      answer: {
        kind: 'text', exact: false, placeholder: t.regionPlaceholder,
        right: (c) => c.region, alt: (c) => regionAlt.get(c.region) ?? [], pool: () => cfg.data.regions.map(regionName),
      },
    },
  };

  return {
    typology: 'geo-map',
    locale,
    map: { ...CITY_MAPS[cfg.id], whole: t.whole },
    layer: { kind: 'point' },
    mapLabel: t.mapLabel,
    ...(t.shortcut && cfg.shortcutIds ? { shortcut: { ...t.shortcut, ids: cfg.shortcutIds } } : {}),
    credit: t.credit,
    id: cfg.id,
    title: t.title,
    tab: t.title,
    category: 'geo',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count'],
    modes: [
      { id: `${p}carte`, title: modes.carte.title, kinds: [`${p}map`], desc: modes.carte.desc, big: true },
      { id: `${p}nom`, title: modes.nom.title, kinds: [`${p}nom`], desc: modes.nom.desc },
      { id: `${p}region`, title: modes.region, kinds: [`${p}reg`], ...(example ? { example: [text(example.nom), text(example.region)] as const } : {}) },
      { id: `${p}melange`, title: modes.melange.title, kinds: [`${p}map`, `${p}nom`, `${p}reg`], desc: modes.melange.desc },
    ],
    pool: () => items,
    fiche: (c) => ({
      kind: 'attributes',
      title: c.nom,
      rows: [
        { label: t.regionLabel, value: c.region, ...(t.keepCase ? { keepCase: true } : {}) },
        ...(c.statut ? [{ label: t.statusLabel, value: c.statut === 'capitale' ? t.capital : t.regionCapital }] : []),
      ],
    }),
    pickedName: (c) => c.nom,
    hoverLabel: (c) => c.nom,
    review: {
      title: review.title,
      placeholder: review.placeholder,
      cardDesc: review.cardDesc(items.length),
      columns: [review.cityColumn, t.regionLabel],
      hint: review.hint,
      cells: (c) => [
        { text: c.nom, style: 'plain' },
        { text: c.region, style: 'plain' },
      ],
      searchKey: (c) => [c.nom, ...c.alt, c.region].map(canonFor(locale)).join(' '),
    },
  };
}
