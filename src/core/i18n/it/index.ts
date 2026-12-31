// L'italien, chargé à la demande. Tutoiement ; noms de lieux d'usage courant (Parigi, Costa d'Avorio), les autres restent acceptés.
import bones from '../../../data/i18n/it/bones.json';
import countryNames from '../../../data/i18n/it/countries.json';
import elements from '../../../data/i18n/it/elements.json';
import films from '../../../data/i18n/it/films.json';
import states from '../../../data/i18n/it/states.json';
import water from '../../../data/i18n/it/us-rivers.json';
import de from '../../../data/i18n/it/villes-de.json';
import esp from '../../../data/i18n/it/villes-es.json';
import fr from '../../../data/i18n/it/villes-fr.json';
import ita from '../../../data/i18n/it/villes-it.json';
import uk from '../../../data/i18n/it/villes-uk.json';
import us from '../../../data/i18n/it/villes-us.json';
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

const terms = (first: string, second: string) => ({ [first]: { precision: '1º mandato' }, [second]: { precision: '2º mandato' } });
const names: DataNames = {
  elements, states,
  countries: countryNames,
  rivers: water.rivers,
  seas: water.seas,
  bones,
  films: films.titres,
  people: {
    and: 'e',
    names: films.personnes,
    teams: {
      'Joel et Ethan Coen': ['fratelli Coen', 'i fratelli Coen'],
      'Jean-Pierre et Luc Dardenne': ['fratelli Dardenne', 'i fratelli Dardenne'],
      'Paolo et Vittorio Taviani': ['fratelli Taviani', 'i fratelli Taviani'],
      'Anthony et Joe Russo': ['fratelli Russo', 'i fratelli Russo'],
      'Lana et Lilly Wachowski': ['sorelle Wachowski', 'le Wachowski', 'fratelli Wachowski'],
    },
  },
  /** Par rang : Grover Cleveland et Donald Trump (deux mandats séparés), puis les deux George Bush. */
  leaders: {
    presidentsus: {
      ...terms('22', '24'), ...terms('45', '47'),
      '41': { court: 'Bush padre', alt: ['George Bush padre', 'Bush padre', 'Bush senior', 'George H. W. Bush'] },
      '43': { court: 'Bush figlio', alt: ['George Bush figlio', 'Bush figlio', 'Bush junior', 'George W. Bush'] },
    },
  },
  cities: { 'villes-fr': fr, 'villes-es': esp, 'villes-de': de, 'villes-it': ita, 'villes-uk': uk, 'villes-us': us },
};

export const it: LocalePack = {
  locale: 'it',
  texts: {
    categories: { geo: 'Geografia', histoire: 'Storia', institutions: 'Istituzioni', sciences: 'Scienze', culture: 'Cultura' },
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
