// Textes anglais des cartes muettes des villes, déduits des mots de la division administrative.
import { capitalize } from '../../normalize';
import type { CityTexts, CityThemeId, ZoomText } from '../texts';

interface Words {
  /** « France », « the United States » */
  readonly country: string;
  readonly mapLabel: string;
  readonly whole: string;
  readonly shortcut?: ZoomText;
  /** Précision ajoutée à l'aide de la carte (médaillons…). */
  readonly help?: string;
  /** « region », « autonomous community », « state » */
  readonly division: string;
  readonly question?: string;
  /** Statut d'une capitale régionale sur la fiche. */
  readonly capital: string;
}

function cityTexts(w: Words): CityTexts {
  const { division: d } = w;
  const a = /^[aeiou]/.test(d) ? 'an' : 'a';
  return {
    title: `Cities of ${w.country}`,
    intro: (n) => `The ${n} main cities of ${w.country}: where they are, and which ${d} they belong to.`,
    mapLabel: w.mapLabel,
    credit: 'Base map: Natural Earth',
    whole: { label: w.whole, aria: `Show the whole of ${w.country}` },
    ...(w.shortcut ? { shortcut: w.shortcut } : {}),
    questions: {
      map: 'Place this city on the map',
      nom: 'Which city is highlighted on the map?',
      region: w.question ?? `Which ${d} is this city in?`,
    },
    help: {
      map: `Click on the dot of the city.${w.help ? ` ${w.help}` : ''} Use the wheel or the + / − buttons to zoom, drag to move.`,
      nom: 'Zoom with + / − to see the surroundings better.',
    },
    cityPlaceholder: 'Name of the city',
    regionPlaceholder: `Name of the ${d}`,
    modes: {
      carte: { title: 'Map: place the city', desc: 'You are given a city, you click on its dot.' },
      nom: { title: 'Map: name the city', desc: 'A dot lights up on the map: which city is it?' },
      region: `City → ${d}`,
      melange: { title: 'Mix', desc: 'All three games at random, map included.' },
    },
    regionLabel: capitalize(d),
    keepCase: false,
    statusLabel: 'Status',
    capital: 'Capital of the country',
    regionCapital: w.capital,
    review: {
      title: `Study the cities of ${w.country}`,
      placeholder: `Search for a city, ${a} ${d}…`,
      cardDesc: (n) => `The list of the ${n} cities with the map, to learn before you play.`,
      cityColumn: 'City',
      hint: 'Click on a row or on a dot on the map.',
    },
  };
}

export const cities: Readonly<Record<CityThemeId, CityTexts>> = {
  'villes-fr': cityTexts({
    country: 'France', whole: 'France', division: 'region', capital: 'Regional capital',
    mapLabel: 'Blank map of mainland France and its regions, with cities as dots',
  }),
  'villes-es': cityTexts({
    country: 'Spain', whole: 'Spain', division: 'autonomous community', capital: 'Capital of an autonomous community',
    mapLabel: 'Blank map of Spain and its autonomous communities, with the Canary Islands at the bottom left and cities as dots',
    help: 'The Canary Islands are at the bottom left.',
  }),
  'villes-de': cityTexts({
    country: 'Germany', whole: 'Germany', division: 'state', capital: 'State capital',
    mapLabel: 'Blank map of Germany and its states, with cities as dots',
    shortcut: { label: 'Rhine', aria: 'Zoom in on the cities of the Rhine and the Ruhr' },
  }),
  'villes-it': cityTexts({
    country: 'Italy', whole: 'Italy', division: 'region', capital: 'Regional capital',
    mapLabel: 'Blank map of Italy and its regions, with cities as dots',
  }),
  'villes-uk': cityTexts({
    country: 'the United Kingdom', whole: 'UK', division: 'region', capital: 'National capital',
    question: 'Which region (or nation) is this city in?',
    mapLabel: 'Blank map of the United Kingdom, its nations and the English regions, with cities as dots',
  }),
  'villes-us': cityTexts({
    country: 'the United States', whole: 'USA', division: 'state', capital: 'State capital',
    mapLabel: 'Blank map of the United States, with Alaska and Hawaii as insets and cities as dots',
    shortcut: { label: 'Northeast', aria: 'Zoom in on the cities of the Northeast, from Boston to Washington' },
    help: 'Alaska and Hawaii are at the bottom left.',
  }),
};
