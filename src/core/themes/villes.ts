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

const universal = (cfg: CityConfig) => ({ id: cfg.id, make: perPack((pack) => makeCitiesTheme(cfg, pack)) });

/** Thèmes à traduire, dans l'ordre d'affichage. */
export const CITY_THEMES = [
  universal(CONFIGS.fr), universal(CONFIGS.es), universal(CONFIGS.de), universal(CONFIGS.it), universal(CONFIGS.uk), universal(CONFIGS.us),
] as const;

const [france, spain, germany, italy, britain, usa] = CITY_THEMES;
export const villesFr = france.make(FR);
export const villesEs = spain.make(FR);
export const villesDe = germany.make(FR);
export const villesIt = italy.make(FR);
export const villesUk = britain.make(FR);
export const villesUs = usa.make(FR);
