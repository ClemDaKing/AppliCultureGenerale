// L'espagnol, chargé à la demande. Tutoiement ; noms de lieux recommandés par la RAE (Misisipi, Hawái), les autres restent acceptés.
import bones from '../../../data/i18n/es/bones.json';
import countryNames from '../../../data/i18n/es/countries.json';
import elements from '../../../data/i18n/es/elements.json';
import films from '../../../data/i18n/es/films.json';
import states from '../../../data/i18n/es/states.json';
import water from '../../../data/i18n/es/us-rivers.json';
import de from '../../../data/i18n/es/villes-de.json';
import esp from '../../../data/i18n/es/villes-es.json';
import fr from '../../../data/i18n/es/villes-fr.json';
import it from '../../../data/i18n/es/villes-it.json';
import uk from '../../../data/i18n/es/villes-uk.json';
import us from '../../../data/i18n/es/villes-us.json';
import type { DataNames } from '../data';
import type { LocalePack } from '../pack';
import { cinema } from './cinema';
import { cities } from './cities';
import { countries } from './countries';
import { deletion } from './deletion';
import { engine } from './engine';
import { game } from './game';
import { home } from './home';
import { chanceliers, presidentsUs } from './leaders';
import { online } from './online';
import { privacy } from './privacy';
import { os, tableau } from './science';
import { etats, fleuvesUs } from './usa';

const terms = (first: string, second: string) => ({ [first]: { precision: '1.er mandato' }, [second]: { precision: '2.º mandato' } });
const names: DataNames = {
  elements, states,
  countries: countryNames,
  rivers: water.rivers,
  seas: water.seas,
  bones,
  films: films.titres,
  people: {
    and: 'y',
    names: films.personnes,
    teams: {
      'Joel et Ethan Coen': ['hermanos Coen', 'los hermanos Coen'],
      'Jean-Pierre et Luc Dardenne': ['hermanos Dardenne', 'los hermanos Dardenne'],
      'Paolo et Vittorio Taviani': ['hermanos Taviani', 'los hermanos Taviani'],
      'Anthony et Joe Russo': ['hermanos Russo', 'los hermanos Russo'],
      'Lana et Lilly Wachowski': ['hermanas Wachowski', 'las Wachowski'],
    },
  },
  /** Par rang : Grover Cleveland et Donald Trump (deux mandats séparés), puis les deux George Bush. */
  leaders: {
    presidentsus: {
      ...terms('22', '24'), ...terms('45', '47'),
      '41': { court: 'Bush padre', alt: ['George Bush padre', 'Bush padre', 'George H. W. Bush'] },
      '43': { court: 'Bush hijo', alt: ['George Bush hijo', 'Bush hijo', 'George W. Bush'] },
    },
  },
  cities: { 'villes-fr': fr, 'villes-es': esp, 'villes-de': de, 'villes-it': it, 'villes-uk': uk, 'villes-us': us },
};

export const es: LocalePack = {
  locale: 'es',
  texts: {
    categories: { geo: 'Geografía', histoire: 'Historia', institutions: 'Instituciones', sciences: 'Ciencias', culture: 'Cultura' },
    tableau, countries, etats, fleuvesUs, os, cinema, presidentsUs, chanceliers, cities,
  },
  engine,
  ui: { ...home, ...game, online, privacy, deletion },
  names,
  ready: [
    'etats', 'fleuvesus', 'villes-fr', 'villes-es', 'villes-de', 'villes-it', 'villes-uk', 'villes-us', 'drapeaux',
    'tableau', 'os', 'presidentsus', 'chanceliers', 'culture', 'cinema',
  ],
};
