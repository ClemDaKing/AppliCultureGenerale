// Textes anglais des deux thèmes sur les pays : drapeaux et culture générale.
import type { ThemeTexts } from '../texts';

export const countries: ThemeTexts['countries'] = {
  continents: {
    'Afrique': 'Africa',
    'Amérique du Nord': 'North America',
    'Amérique du Sud': 'South America',
    'Asie': 'Asia',
    'Europe': 'Europe',
    'Océanie': 'Oceania',
  },
  labels: { flag: 'Flag', country: 'Country', capital: 'Capital', currency: 'Currency', continent: 'Continent' },
  placeholders: { country: 'Name of the country', capital: 'Name of the capital', currency: 'Name of the currency', continent: 'Name of the continent' },
  drapeaux: {
    title: 'Flags of the world',
    tab: 'Flags',
    intro: (n) => `${n} flags: the member countries of the UN, the Vatican and Palestine. Start with one continent, then move on to the whole world.`,
    questions: { flag2name: 'Which country does this flag belong to?', name2flag: 'Which flag belongs to this country?' },
    modes: {
      drapeau: { title: 'Flag → country', desc: 'You are shown a flag, you find the country.' },
      pays2drapeau: { title: 'Country → flag', example: 'France' },
      drapmelange: { title: 'Mix', desc: 'Both flag games, at random.' },
    },
    review: {
      title: 'Study the flags',
      placeholder: 'Search for a country, a continent…',
      cardDesc: (n) => `The ${n} flags and their countries, to learn before you play.`,
      hint: 'Click on a row or on a flag.',
    },
  },
  culture: {
    title: 'General knowledge',
    intro: (n) => `The ${n} countries of the world: their capital, currency and continent. Start with one continent, then move on to the whole world.`,
    questions: {
      capitale: 'What is the capital of this country?',
      pays: 'Which country has this capital?',
      monnaie: 'What is the currency of this country?',
      continent: 'Which continent is this country in?',
    },
    modes: {
      cgcapitale: { title: 'Country → capital', desc: 'You are given a country, you find its capital.' },
      cgpays: { title: 'Capital → country', example: ['Ottawa', 'Canada'] },
      cgmonnaie: { title: 'Country → currency', example: ['Japan', 'yen'] },
      cgcontinent: { title: 'Country → continent', example: ['Peru', 'South America'] },
      cgmelange: { title: 'Mix', desc: 'Capitals, currencies and continents, at random.' },
    },
    review: {
      title: 'Study the countries of the world',
      placeholder: 'Search for a country…',
      cardDesc: (n) => `The ${n} countries as flip cards, to learn before you play.`,
      hint: 'Click on a row of the table, then reveal the answers on the card.',
    },
  },
};
