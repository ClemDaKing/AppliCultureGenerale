// L'anglais, chargé à la demande. Orthographe des éléments : celle de l'IUPAC (aluminium, caesium, sulfur).
import countryNames from '../../../data/i18n/en/countries.json';
import elements from '../../../data/i18n/en/elements.json';
import states from '../../../data/i18n/en/states.json';
import water from '../../../data/i18n/en/us-rivers.json';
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

const none = { villes: {}, regions: {} };
/** Vide : pas encore traduit, donc absent de `ready`. */
const names: DataNames = {
  elements, states,
  countries: countryNames,
  rivers: water.rivers,
  seas: water.seas,
  bones: {}, films: {}, leaders: {},
  cities: { 'villes-fr': none, 'villes-es': none, 'villes-de': none, 'villes-it': none, 'villes-uk': none, 'villes-us': none },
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
  ready: ['etats', 'fleuvesus', 'drapeaux', 'tableau', 'culture'],
};
