// Textes italiens du cinéma. Pays et récompenses sont identifiés par leur nom français.
import { translated } from '../data';
import type { WorkTexts } from '../texts';

const COUNTRIES: Readonly<Record<string, string>> = {
  'Algérie': 'Algeria', 'Allemagne': 'Germania', 'Australie': 'Australia', 'Autriche': 'Austria', 'Belgique': 'Belgio',
  'Brésil': 'Brasile', 'Canada': 'Canada', 'Chine': 'Cina', 'Corée du Sud': 'Corea del Sud', 'Danemark': 'Danimarca',
  'Espagne': 'Spagna', 'France': 'Francia', 'Grèce': 'Grecia', 'Hong Kong': 'Hong Kong', 'Inde': 'India', 'Iran': 'Iran',
  'Irlande': 'Irlanda', 'Italie': 'Italia', 'Japon': 'Giappone', 'Luxembourg': 'Lussemburgo', 'Mauritanie': 'Mauritania',
  'Mexique': 'Messico', 'Norvège': 'Norvegia', 'Nouvelle-Zélande': 'Nuova Zelanda', 'Pologne': 'Polonia', 'Roumanie': 'Romania',
  'Royaume-Uni': 'Regno Unito', 'Suède': 'Svezia', 'Suisse': 'Svizzera', 'Sénégal': 'Senegal', 'Taïwan': 'Taiwan',
  'Tchécoslovaquie': 'Cecoslovacchia', 'Tchéquie': 'Repubblica Ceca', 'Thaïlande': 'Thailandia', 'Turquie': 'Turchia',
  'Union soviétique': 'Unione Sovietica', 'Yougoslavie': 'Jugoslavia', 'États-Unis': 'Stati Uniti',
};
const AWARDS: Readonly<Record<string, string>> = {
  'Oscar du meilleur film': 'Oscar al miglior film',
  'Palme d’or': "Palma d'oro",
  'Grand Prix du Festival de Cannes': 'Gran Premio del Festival di Cannes',
  'César du meilleur film': 'César per il miglior film',
};

/** « anni novanta ». Seulement les décennies sans équivoque : « anni venti » vaut pour 1920 et 2020. */
const IN_WORDS: Readonly<Record<number, string>> = {
  1930: 'trenta', 1940: 'quaranta', 1950: 'cinquanta', 1960: 'sessanta', 1970: 'settanta', 1980: 'ottanta', 1990: 'novanta',
};

export const cinema: WorkTexts = {
  title: 'Cinema',
  tab: 'Cinema',
  intro: (n) => `${n} film che hanno segnato la storia del cinema, tra cui tutti i vincitori dell'Oscar al miglior film, della Palma d'oro e del César per il miglior film. Impostazione: film francesi, non francesi o premiati.`,
  questions: {
    auteur: 'Chi ha diretto questo film?',
    annee: 'In che anno è uscito questo film?',
    decennie: 'Di quale decennio è questo film?',
    oeuvre: 'Quale film ha diretto…',
  },
  ofAuthor: (name) => `${name}?`,
  placeholders: { auteur: 'Nome di chi ha diretto il film', annee: 'Anno, p. es. 1985', decennie: 'Decennio, p. es. 1980', oeuvre: 'Titolo del film' },
  decade: (d) => `Anni ${d}`,
  decadeAlt: (d) => [String(d), `anni ${String(d).slice(2)}`, String(d).slice(2), ...(IN_WORDS[d] ? [`anni ${IN_WORDS[d]}`] : [])],
  labels: { auteur: 'Regia', annee: 'Anno', acteurs: 'Cast', pays: 'Paese', prix: 'Premi' },
  animation: "Film d'animazione",
  country: (id) => translated(COUNTRIES, id, 'pays de film'),
  award: (id) => translated(AWARDS, id, 'récompense'),
  acteur: {
    question: 'Chi recita in questo film?',
    placeholder: "Nome dell'attore o dell'attrice",
    mode: { title: 'Film → cast', desc: 'Chi interpreta uno dei ruoli principali?' },
  },
  modes: {
    auteur: { title: 'Film → regia', desc: "Ricevi un titolo e trovi chi l'ha diretto." },
    annee: { title: 'Film → anno', example: ['Titanic', '1997'] },
    decennie: { title: 'Film → decennio', desc: "Più facile dell'anno esatto: gli anni 1960, 1970, 1980…" },
    oeuvre: { title: 'Regia → film', example: ['Hitchcock', 'Psyco'] },
    melange: { title: 'Misto', desc: 'Tutte le domande, a caso.' },
  },
  review: {
    title: 'Ripassa i film',
    placeholder: 'Cerca un titolo…',
    cardDesc: (n) => `I ${n} film in schede da girare, per imparare prima di giocare.`,
    column: 'Titolo',
    hint: 'Scegli una riga della tabella e scopri le risposte sulla scheda.',
  },
};
