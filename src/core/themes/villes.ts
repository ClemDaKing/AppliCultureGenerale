// Cartes muettes des villes : un thème par pays, produit par `makeCitiesTheme`.
import de from '../../data/themes/villes-de.json';
import es from '../../data/themes/villes-es.json';
import fr from '../../data/themes/villes-fr.json';
import it from '../../data/themes/villes-it.json';
import uk from '../../data/themes/villes-uk.json';
import us from '../../data/themes/villes-us.json';
import { CITY_MAPS } from '../geo';
import { makeCitiesTheme, type RegionWords } from './cities';

const REGION: RegionWords = {
  label: 'Région', game: 'Ville → région', question: 'Dans quelle région se trouve cette ville ?',
  placeholder: 'Nom de la région', capital: 'Capitale de région', which: 'quelle région', one: 'une région',
};

export const villesFr = makeCitiesTheme({
  id: 'villes-fr', prefix: 'vfr', of: 'de France', map: CITY_MAPS['villes-fr'], data: fr, words: REGION,
  mapLabel: 'Carte muette de la France métropolitaine et de ses régions, avec les villes en points',
});

export const villesEs = makeCitiesTheme({
  id: 'villes-es', prefix: 'ves', of: 'd\'Espagne', map: CITY_MAPS['villes-es'], data: es,
  words: {
    label: 'Communauté autonome', game: 'Ville → communauté autonome',
    question: 'Dans quelle communauté autonome se trouve cette ville ?', placeholder: 'Nom de la communauté',
    capital: 'Capitale de communauté autonome', which: 'quelle communauté autonome', one: 'une communauté',
  },
  mapLabel: 'Carte muette de l\'Espagne et de ses communautés autonomes, les Canaries en bas à gauche, avec les villes en points',
  help: 'Les Canaries sont en bas à gauche.',
});

export const villesDe = makeCitiesTheme({
  id: 'villes-de', prefix: 'vde', of: 'd\'Allemagne', map: CITY_MAPS['villes-de'], data: de,
  words: {
    label: 'Land', game: 'Ville → Land', question: 'Dans quel Land se trouve cette ville ?',
    placeholder: 'Nom du Land', capital: 'Capitale du Land', which: 'quel Land', one: 'un Land', keepCase: true,
  },
  mapLabel: 'Carte muette de l\'Allemagne et de ses Länder, avec les villes en points',
  shortcut: {
    label: 'Rhin', aria: 'Zoomer sur les villes du Rhin et de la Ruhr',
    ids: ['dortmund', 'essen', 'dusseldorf', 'cologne', 'bonn', 'wiesbaden', 'mayence', 'francfort'],
  },
});

export const villesIt = makeCitiesTheme({
  id: 'villes-it', prefix: 'vit', of: 'd\'Italie', map: CITY_MAPS['villes-it'], data: it, words: REGION,
  mapLabel: 'Carte muette de l\'Italie et de ses régions, avec les villes en points',
});

export const villesUk = makeCitiesTheme({
  id: 'villes-uk', prefix: 'vuk', of: 'du Royaume-Uni', map: CITY_MAPS['villes-uk'], data: uk,
  words: {
    label: 'Région', game: 'Ville → région', question: 'Dans quelle région (ou nation) se trouve cette ville ?',
    placeholder: 'Nom de la région', capital: 'Capitale de nation', which: 'quelle région', one: 'une région',
  },
  mapLabel: 'Carte muette du Royaume-Uni, de ses nations et des régions anglaises, avec les villes en points',
});

export const villesUs = makeCitiesTheme({
  id: 'villes-us', prefix: 'vus', of: 'des États-Unis', map: CITY_MAPS['villes-us'], data: us,
  words: {
    label: 'État', game: 'Ville → État', question: 'Dans quel État se trouve cette ville ?',
    placeholder: 'Nom de l\'État', capital: 'Capitale de l\'État', which: 'quel État', one: 'un État', keepCase: true,
  },
  mapLabel: 'Carte muette des États-Unis, avec l\'Alaska et Hawaï en médaillon, et les villes en points',
  shortcut: {
    label: 'Nord-Est', aria: 'Zoomer sur les villes du Nord-Est, de Boston à Washington',
    ids: ['boston', 'new-york', 'philadelphie', 'baltimore', 'washington'],
  },
  help: 'L\'Alaska et Hawaï sont en bas à gauche.',
});
