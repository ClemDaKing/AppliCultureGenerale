// Textes anglais du cinéma. Pays et récompenses sont identifiés par leur nom français.
import { translated } from '../data';
import type { WorkTexts } from '../texts';

const COUNTRIES: Readonly<Record<string, string>> = {
  'Algérie': 'Algeria', 'Allemagne': 'Germany', 'Australie': 'Australia', 'Autriche': 'Austria', 'Belgique': 'Belgium',
  'Brésil': 'Brazil', 'Canada': 'Canada', 'Chine': 'China', 'Corée du Sud': 'South Korea', 'Danemark': 'Denmark',
  'Espagne': 'Spain', 'France': 'France', 'Grèce': 'Greece', 'Hong Kong': 'Hong Kong', 'Inde': 'India', 'Iran': 'Iran',
  'Irlande': 'Ireland', 'Italie': 'Italy', 'Japon': 'Japan', 'Luxembourg': 'Luxembourg', 'Mauritanie': 'Mauritania',
  'Mexique': 'Mexico', 'Norvège': 'Norway', 'Nouvelle-Zélande': 'New Zealand', 'Pologne': 'Poland', 'Roumanie': 'Romania',
  'Royaume-Uni': 'United Kingdom', 'Suède': 'Sweden', 'Suisse': 'Switzerland', 'Sénégal': 'Senegal', 'Taïwan': 'Taiwan',
  'Tchécoslovaquie': 'Czechoslovakia', 'Tchéquie': 'Czechia', 'Thaïlande': 'Thailand', 'Turquie': 'Turkey',
  'Union soviétique': 'Soviet Union', 'Yougoslavie': 'Yugoslavia', 'États-Unis': 'United States',
};
const AWARDS: Readonly<Record<string, string>> = {
  'Oscar du meilleur film': 'Academy Award for Best Picture',
  'Palme d’or': 'Palme d’Or',
  'Grand Prix du Festival de Cannes': 'Grand Prix at the Cannes Film Festival',
  'César du meilleur film': 'César Award for Best Film',
};

export const cinema: WorkTexts = {
  title: 'Film',
  tab: 'Film',
  intro: (n) => `${n} films that marked the history of cinema, including every Oscar for Best Picture, every Palme d’Or and every César for Best Film. Setting: French, non-French or award-winning films.`,
  questions: {
    auteur: 'Who directed this film?',
    annee: 'In which year was this film released?',
    decennie: 'Which decade is this film from?',
    oeuvre: 'Which film was directed by…',
  },
  ofAuthor: (name) => `${name}?`,
  placeholders: { auteur: 'Name of the director', annee: 'Year, e.g. 1985', decennie: 'Decade, e.g. 1980', oeuvre: 'Title of the film' },
  decade: (d) => `${d}s`,
  decadeAlt: (d) => [String(d), `${String(d).slice(2)}s`, String(d).slice(2)],
  labels: { auteur: 'Director', annee: 'Year', acteurs: 'Cast', pays: 'Country', prix: 'Awards' },
  animation: 'Animated film',
  country: (id) => translated(COUNTRIES, id, 'pays de film'),
  award: (id) => translated(AWARDS, id, 'récompense'),
  acteur: {
    question: 'Who stars in this film?',
    placeholder: 'Name of the actor or actress',
    mode: { title: 'Film → actor or actress', desc: 'Who plays one of the leading roles?' },
  },
  modes: {
    auteur: { title: 'Film → director', desc: 'You are given a title, you find its director.' },
    annee: { title: 'Film → year', example: ['Titanic', '1997'] },
    decennie: { title: 'Film → decade', desc: 'Easier than the exact year: the 1960s, 1970s, 1980s…' },
    oeuvre: { title: 'Director → film', example: ['Hitchcock', 'Psycho'] },
    melange: { title: 'Mix', desc: 'All the questions, at random.' },
  },
  review: {
    title: 'Study the films',
    placeholder: 'Search for a title…',
    cardDesc: (n) => `The ${n} films as flip cards, to learn before you play.`,
    column: 'Title',
    hint: 'Click on a row of the table, then reveal the answers on the card.',
  },
};
