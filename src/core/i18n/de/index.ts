// L'allemand, chargé à la demande. Tutoiement ; noms de lieux d'usage courant (Mailand, Elfenbeinküste), les autres restent acceptés.
import bones from '../../../data/i18n/de/bones.json';
import countryNames from '../../../data/i18n/de/countries.json';
import elements from '../../../data/i18n/de/elements.json';
import films from '../../../data/i18n/de/films.json';
import states from '../../../data/i18n/de/states.json';
import water from '../../../data/i18n/de/us-rivers.json';
import ger from '../../../data/i18n/de/villes-de.json';
import esp from '../../../data/i18n/de/villes-es.json';
import fr from '../../../data/i18n/de/villes-fr.json';
import it from '../../../data/i18n/de/villes-it.json';
import uk from '../../../data/i18n/de/villes-uk.json';
import us from '../../../data/i18n/de/villes-us.json';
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

const terms = (first: string, second: string) => ({ [first]: { precision: '1. Amtszeit' }, [second]: { precision: '2. Amtszeit' } });
const names: DataNames = {
  elements, states,
  countries: countryNames,
  rivers: water.rivers,
  seas: water.seas,
  bones,
  films: films.titres,
  people: {
    and: 'und',
    names: films.personnes,
    teams: {
      'Joel et Ethan Coen': ['Coen-Brüder', 'Brüder Coen', 'Gebrüder Coen'],
      'Jean-Pierre et Luc Dardenne': ['Dardenne-Brüder', 'Brüder Dardenne'],
      'Paolo et Vittorio Taviani': ['Taviani-Brüder', 'Brüder Taviani'],
      'Anthony et Joe Russo': ['Russo-Brüder', 'Brüder Russo'],
      'Lana et Lilly Wachowski': ['Wachowski-Schwestern', 'Wachowski-Geschwister', 'Wachowskis'],
    },
  },
  /** Par rang : Grover Cleveland et Donald Trump (deux mandats séparés), puis les deux George Bush. */
  leaders: {
    presidentsus: {
      ...terms('22', '24'), ...terms('45', '47'),
      '41': { court: 'Bush senior', alt: ['George Bush senior', 'Bush senior', 'Bush sen.', 'George H. W. Bush'] },
      '43': { court: 'Bush junior', alt: ['George Bush junior', 'Bush junior', 'Bush jun.', 'George W. Bush'] },
    },
  },
  cities: { 'villes-fr': fr, 'villes-es': esp, 'villes-de': ger, 'villes-it': it, 'villes-uk': uk, 'villes-us': us },
};

export const de: LocalePack = {
  locale: 'de',
  texts: {
    categories: { geo: 'Geografie', histoire: 'Geschichte', institutions: 'Institutionen', sciences: 'Wissenschaft', culture: 'Kultur' },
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
