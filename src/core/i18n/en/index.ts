// L'anglais, chargé à la demande. Orthographe des éléments : celle de l'IUPAC (aluminium, caesium, sulfur).
import bones from '../../../data/i18n/en/bones.json';
import countryNames from '../../../data/i18n/en/countries.json';
import elements from '../../../data/i18n/en/elements.json';
import films from '../../../data/i18n/en/films.json';
import states from '../../../data/i18n/en/states.json';
import water from '../../../data/i18n/en/us-rivers.json';
import de from '../../../data/i18n/en/villes-de.json';
import es from '../../../data/i18n/en/villes-es.json';
import fr from '../../../data/i18n/en/villes-fr.json';
import it from '../../../data/i18n/en/villes-it.json';
import uk from '../../../data/i18n/en/villes-uk.json';
import us from '../../../data/i18n/en/villes-us.json';
import type { DataNames } from '../data';
import type { LocalePack } from '../pack';
import { cinema } from './cinema';
import { cities } from './cities';
import { countries } from './countries';
import { engine } from './engine';
import { game } from './game';
import { home } from './home';
import { chanceliers, presidentsUs } from './leaders';
import { online } from './online';
import { privacy } from './privacy';
import { os, tableau } from './science';
import { etats, fleuvesUs } from './usa';

const terms = (first: string, second: string) => ({ [first]: { precision: 'first term' }, [second]: { precision: 'second term' } });
/** Vide : pas encore traduit, donc absent de `ready`. */
const names: DataNames = {
  elements, states,
  countries: countryNames,
  rivers: water.rivers,
  seas: water.seas,
  bones,
  films: films.titres,
  people: { and: 'and', names: films.personnes },
  /** Grover Cleveland puis Donald Trump, par rang. */
  leaders: { presidentsus: { ...terms('22', '24'), ...terms('45', '47') } },
  cities: { 'villes-fr': fr, 'villes-es': es, 'villes-de': de, 'villes-it': it, 'villes-uk': uk, 'villes-us': us },
};

export const en: LocalePack = {
  locale: 'en',
  texts: {
    categories: { geo: 'Geography', histoire: 'History', institutions: 'Institutions', sciences: 'Science', culture: 'Culture' },
    tableau, countries, etats, fleuvesUs, os, cinema, presidentsUs, chanceliers, cities,
  },
  engine,
  ui: { ...home, ...game, online, privacy },
  names,
  ready: [
    'etats', 'fleuvesus', 'villes-fr', 'villes-es', 'villes-de', 'villes-it', 'villes-uk', 'villes-us', 'drapeaux',
    'tableau', 'os', 'presidentsus', 'chanceliers', 'culture', 'cinema',
  ],
};
