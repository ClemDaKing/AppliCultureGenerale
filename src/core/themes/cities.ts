// Fabrique des cartes muettes des villes (typologie geo-map, couche de points) :
// placer la ville, nommer le point allumé, retrouver sa région. Un thème par pays.
import type { MapShortcut, MapSpec } from '../geo';
import { canon } from '../normalize';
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

/** Mots de la division administrative : « région », « Land », « État »… */
export interface RegionWords {
  /** Libellé de colonne et de fiche : « Région », « Land ». */
  readonly label: string;
  /** Titre du jeu : « Ville → région ». */
  readonly game: string;
  /** « Dans quel Land se trouve cette ville ? » */
  readonly question: string;
  /** « Nom du Land » */
  readonly placeholder: string;
  /** Statut d'une capitale régionale sur la fiche : « Capitale du Land ». */
  readonly capital: string;
  /** « quel Land », pour l'accueil. */
  readonly which: string;
  /** « un Land », pour la recherche de la révision. */
  readonly one: string;
  /** Libellé à garder avec sa majuscule dans la correction (« Land », « État »). */
  readonly keepCase?: boolean;
}

export interface CityConfig {
  readonly id: string;
  /** Préfixe des identifiants de mode (records `dep:best:<mode>`). */
  readonly prefix: string;
  /** « de France », « d'Espagne », « des États-Unis » */
  readonly of: string;
  readonly map: MapSpec;
  readonly data: CityData;
  readonly words: RegionWords;
  readonly mapLabel: string;
  readonly shortcut?: MapShortcut;
  /** Précision ajoutée à l'aide de la carte (médaillons…). */
  readonly help?: string;
}

const text = (t: string): Subject => ({ kind: 'text', text: t });

/** Mots sans accents ni ponctuation, séparés par une espace. */
const words = (s: string) => ` ${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

/** La ville porte le nom de sa région (Berlin, Communauté de Madrid, Oklahoma City…) : question trop facile. */
export function namedAfterRegion(it: CityItem): boolean {
  const city = words(it.nom);
  const region = words(it.region);
  return region.includes(city) || city.includes(region);
}

export function toCities(data: CityData): readonly CityItem[] {
  return data.villes
    .map((v): CityItem => {
      const base = { kind: 'ville' as const, id: v.id, nom: v.nom, alt: v.alt, region: v.region, lat: v.lat, lon: v.lon };
      return v.statut === 'capitale' || v.statut === 'chef-lieu' ? { ...base, statut: v.statut } : base;
    })
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
}

export function makeCitiesTheme(cfg: CityConfig): GeoMapTheme<CityItem> {
  const items = toCities(cfg.data);
  const { prefix: p, words: w } = cfg;
  const names = () => items.map((c) => c.nom);
  const example = items.find((c) => c.statut === 'chef-lieu' && !namedAfterRegion(c)) ?? items[0];

  const kinds: Readonly<Record<string, QuestionKind<CityItem>>> = {
    [`${p}map`]: {
      label: 'Placez cette ville sur la carte',
      map: 'show',
      help: `Cliquez sur le point de la ville.${cfg.help ? ` ${cfg.help}` : ''} Molette ou boutons + / − pour zoomer, glisser pour déplacer.`,
      answer: { kind: 'click' },
      subject: (c) => text(c.nom),
    },
    [`${p}nom`]: {
      label: 'Quelle est la ville allumée sur la carte ?',
      map: 'lit',
      help: 'Zoomez avec + / − pour mieux voir les alentours.',
      subject: () => ({ kind: 'none' }),
      answer: { kind: 'text', exact: false, placeholder: 'Nom de la ville', right: (c) => c.nom, alt: (c) => c.alt, pool: names },
    },
    [`${p}reg`]: {
      label: w.question,
      map: 'none',
      help: '',
      subject: (c) => text(c.nom),
      eligible: (c) => !namedAfterRegion(c),
      answer: { kind: 'text', exact: false, placeholder: w.placeholder, right: (c) => c.region, alt: () => [], pool: () => cfg.data.regions },
    },
  };

  return {
    typology: 'geo-map',
    map: cfg.map,
    layer: { kind: 'point' },
    mapLabel: cfg.mapLabel,
    ...(cfg.shortcut ? { shortcut: cfg.shortcut } : {}),
    credit: 'Fond de carte : Natural Earth',
    id: cfg.id,
    title: `Villes ${cfg.of}`,
    tab: `Villes ${cfg.of}`,
    category: 'geo',
    intro: `Les ${items.length} principales villes ${cfg.of} : où elles se trouvent et dans ${w.which} elles sont.`,
    items,
    kinds,
    settings: ['count'],
    modes: [
      { id: `${p}carte`, title: 'Carte : placer la ville', kinds: [`${p}map`], desc: 'On vous donne une ville, vous cliquez sur son point.', big: true },
      { id: `${p}nom`, title: 'Carte : nommer la ville', kinds: [`${p}nom`], desc: 'Un point s\'allume sur la carte : quelle est cette ville ?' },
      { id: `${p}region`, title: w.game, kinds: [`${p}reg`], ...(example ? { example: [text(example.nom), text(example.region)] as const } : {}) },
      { id: `${p}melange`, title: 'Mélange', kinds: [`${p}map`, `${p}nom`, `${p}reg`], desc: 'Les trois jeux, au hasard, carte comprise.' },
    ],
    pool: () => items,
    fiche: (c) => ({
      kind: 'attributes',
      title: c.nom,
      rows: [
        { label: w.label, value: c.region, ...(w.keepCase ? { keepCase: true } : {}) },
        ...(c.statut ? [{ label: 'Statut', value: c.statut === 'capitale' ? 'Capitale du pays' : w.capital }] : []),
      ],
    }),
    pickedName: (c) => c.nom,
    hoverLabel: (c) => c.nom,
    review: {
      title: `Réviser les villes ${cfg.of}`,
      placeholder: `Chercher une ville, ${w.one}…`,
      cardDesc: `La liste des ${items.length} villes avec la carte, pour apprendre avant de jouer.`,
      columns: ['Ville', w.label],
      hint: 'Cliquez sur une ligne ou sur un point de la carte.',
      cells: (c) => [
        { text: c.nom, style: 'plain' },
        { text: c.region, style: 'plain' },
      ],
      searchKey: (c) => [c.nom, ...c.alt, c.region].map(canon).join(' '),
    },
  };
}
