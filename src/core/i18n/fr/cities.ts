// Textes français des cartes muettes des villes, déduits des mots de la division administrative.
import { CITY_MAPS } from '../../geo';
import type { CityTexts, CityThemeId, ZoomText } from '../texts';

interface CityWords {
  /** « de France », « d'Espagne », « des États-Unis » */
  readonly of: string;
  readonly mapLabel: string;
  readonly shortcut?: ZoomText;
  /** Précision ajoutée à l'aide de la carte (médaillons…). */
  readonly help?: string;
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

function cityTexts(id: CityThemeId, w: CityWords): CityTexts {
  return {
    title: `Villes ${w.of}`,
    intro: (n) => `Les ${n} principales villes ${w.of} : où elles se trouvent et dans ${w.which} elles sont.`,
    mapLabel: w.mapLabel,
    credit: 'Fond de carte : Natural Earth',
    whole: CITY_MAPS[id].whole,
    ...(w.shortcut ? { shortcut: w.shortcut } : {}),
    questions: { map: 'Placez cette ville sur la carte', nom: 'Quelle est la ville allumée sur la carte ?', region: w.question },
    help: {
      map: `Cliquez sur le point de la ville.${w.help ? ` ${w.help}` : ''} Molette ou boutons + / − pour zoomer, glisser pour déplacer.`,
      nom: 'Zoomez avec + / − pour mieux voir les alentours.',
    },
    cityPlaceholder: 'Nom de la ville',
    regionPlaceholder: w.placeholder,
    modes: {
      carte: { title: 'Carte : placer la ville', desc: 'On vous donne une ville, vous cliquez sur son point.' },
      nom: { title: 'Carte : nommer la ville', desc: 'Un point s\'allume sur la carte : quelle est cette ville ?' },
      region: w.game,
      melange: { title: 'Mélange', desc: 'Les trois jeux, au hasard, carte comprise.' },
    },
    regionLabel: w.label,
    keepCase: w.keepCase ?? false,
    statusLabel: 'Statut',
    capital: 'Capitale du pays',
    regionCapital: w.capital,
    review: {
      title: `Réviser les villes ${w.of}`,
      placeholder: `Chercher une ville, ${w.one}…`,
      cardDesc: (n) => `La liste des ${n} villes avec la carte, pour apprendre avant de jouer.`,
      cityColumn: 'Ville',
      hint: 'Cliquez sur une ligne ou sur un point de la carte.',
    },
  };
}

const REGION = {
  label: 'Région', game: 'Ville → région', question: 'Dans quelle région se trouve cette ville ?',
  placeholder: 'Nom de la région', capital: 'Capitale de région', which: 'quelle région', one: 'une région',
} as const;

export const cities: Readonly<Record<CityThemeId, CityTexts>> = {
  'villes-fr': cityTexts('villes-fr', {
    ...REGION, of: 'de France',
    mapLabel: 'Carte muette de la France métropolitaine et de ses régions, avec les villes en points',
  }),
  'villes-es': cityTexts('villes-es', {
    of: 'd\'Espagne', label: 'Communauté autonome', game: 'Ville → communauté autonome',
    question: 'Dans quelle communauté autonome se trouve cette ville ?', placeholder: 'Nom de la communauté',
    capital: 'Capitale de communauté autonome', which: 'quelle communauté autonome', one: 'une communauté',
    mapLabel: 'Carte muette de l\'Espagne et de ses communautés autonomes, les Canaries en bas à gauche, avec les villes en points',
    help: 'Les Canaries sont en bas à gauche.',
  }),
  'villes-de': cityTexts('villes-de', {
    of: 'd\'Allemagne', label: 'Land', game: 'Ville → Land', question: 'Dans quel Land se trouve cette ville ?',
    placeholder: 'Nom du Land', capital: 'Capitale du Land', which: 'quel Land', one: 'un Land', keepCase: true,
    mapLabel: 'Carte muette de l\'Allemagne et de ses Länder, avec les villes en points',
    shortcut: { label: 'Rhin', aria: 'Zoomer sur les villes du Rhin et de la Ruhr' },
  }),
  'villes-it': cityTexts('villes-it', {
    ...REGION, of: 'd\'Italie', mapLabel: 'Carte muette de l\'Italie et de ses régions, avec les villes en points',
  }),
  'villes-uk': cityTexts('villes-uk', {
    ...REGION, of: 'du Royaume-Uni', question: 'Dans quelle région (ou nation) se trouve cette ville ?', capital: 'Capitale de nation',
    mapLabel: 'Carte muette du Royaume-Uni, de ses nations et des régions anglaises, avec les villes en points',
  }),
  'villes-us': cityTexts('villes-us', {
    of: 'des États-Unis', label: 'État', game: 'Ville → État', question: 'Dans quel État se trouve cette ville ?',
    placeholder: 'Nom de l\'État', capital: 'Capitale de l\'État', which: 'quel État', one: 'un État', keepCase: true,
    mapLabel: 'Carte muette des États-Unis, avec l\'Alaska et Hawaï en médaillon, et les villes en points',
    shortcut: { label: 'Nord-Est', aria: 'Zoomer sur les villes du Nord-Est, de Boston à Washington' },
    help: 'L\'Alaska et Hawaï sont en bas à gauche.',
  }),
};
