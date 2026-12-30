// Cartes muettes des villes : un thème par pays, produit par `makeCitiesTheme`.
import de from '../../data/themes/villes-de.json';
import es from '../../data/themes/villes-es.json';
import fr from '../../data/themes/villes-fr.json';
import it from '../../data/themes/villes-it.json';
import uk from '../../data/themes/villes-uk.json';
import us from '../../data/themes/villes-us.json';
import { FR, perPack } from '../i18n/pack';
import { makeCitiesTheme, type CityConfig } from './cities';

const CONFIGS = {
  fr: { id: 'villes-fr', prefix: 'vfr', data: fr },
  es: { id: 'villes-es', prefix: 'ves', data: es },
  de: {
    id: 'villes-de', prefix: 'vde', data: de,
    shortcutIds: ['dortmund', 'essen', 'dusseldorf', 'cologne', 'bonn', 'wiesbaden', 'mayence', 'francfort'],
  },
  it: { id: 'villes-it', prefix: 'vit', data: it },
  uk: { id: 'villes-uk', prefix: 'vuk', data: uk },
  us: { id: 'villes-us', prefix: 'vus', data: us, shortcutIds: ['boston', 'new-york', 'philadelphie', 'baltimore', 'washington'] },
} as const satisfies Record<string, CityConfig>;

const make = (cfg: CityConfig) => perPack((pack) => makeCitiesTheme(cfg, pack));

/** Fabriques dans l'ordre d'affichage. */
export const CITY_THEMES = [
  make(CONFIGS.fr), make(CONFIGS.es), make(CONFIGS.de), make(CONFIGS.it), make(CONFIGS.uk), make(CONFIGS.us),
] as const;

const [makeFr, makeEs, makeDe, makeIt, makeUk, makeUs] = CITY_THEMES;
export const villesFr = makeFr(FR);
export const villesEs = makeEs(FR);
export const villesDe = makeDe(FR);
export const villesIt = makeIt(FR);
export const villesUk = makeUk(FR);
export const villesUs = makeUs(FR);
