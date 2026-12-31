// Textes espagnols du cinéma. Pays et récompenses sont identifiés par leur nom français.
import { translated } from '../data';
import type { WorkTexts } from '../texts';

const COUNTRIES: Readonly<Record<string, string>> = {
  'Algérie': 'Argelia', 'Allemagne': 'Alemania', 'Australie': 'Australia', 'Autriche': 'Austria', 'Belgique': 'Bélgica',
  'Brésil': 'Brasil', 'Canada': 'Canadá', 'Chine': 'China', 'Corée du Sud': 'Corea del Sur', 'Danemark': 'Dinamarca',
  'Espagne': 'España', 'France': 'Francia', 'Grèce': 'Grecia', 'Hong Kong': 'Hong Kong', 'Inde': 'India', 'Iran': 'Irán',
  'Irlande': 'Irlanda', 'Italie': 'Italia', 'Japon': 'Japón', 'Luxembourg': 'Luxemburgo', 'Mauritanie': 'Mauritania',
  'Mexique': 'México', 'Norvège': 'Noruega', 'Nouvelle-Zélande': 'Nueva Zelanda', 'Pologne': 'Polonia', 'Roumanie': 'Rumanía',
  'Royaume-Uni': 'Reino Unido', 'Suède': 'Suecia', 'Suisse': 'Suiza', 'Sénégal': 'Senegal', 'Taïwan': 'Taiwán',
  'Tchécoslovaquie': 'Checoslovaquia', 'Tchéquie': 'Chequia', 'Thaïlande': 'Tailandia', 'Turquie': 'Turquía',
  'Union soviétique': 'Unión Soviética', 'Yougoslavie': 'Yugoslavia', 'États-Unis': 'Estados Unidos',
};
const AWARDS: Readonly<Record<string, string>> = {
  'Oscar du meilleur film': 'Óscar a la mejor película',
  'Palme d’or': 'Palma de Oro',
  'Grand Prix du Festival de Cannes': 'Gran Premio del Festival de Cannes',
  'César du meilleur film': 'César a la mejor película',
};

export const cinema: WorkTexts = {
  title: 'Cine',
  tab: 'Cine',
  intro: (n) => `${n} películas que marcaron la historia del cine, incluidas todas las ganadoras del Óscar a la mejor película, de la Palma de Oro y del César a la mejor película. Ajuste: películas francesas, no francesas o premiadas.`,
  questions: {
    auteur: '¿Quién dirigió esta película?',
    annee: '¿En qué año se estrenó esta película?',
    decennie: '¿De qué década es esta película?',
    oeuvre: '¿Qué película dirigió…',
  },
  ofAuthor: (name) => `${name}?`,
  placeholders: { auteur: 'Nombre del director', annee: 'Año, p. ej., 1985', decennie: 'Década, p. ej., 1980', oeuvre: 'Título de la película' },
  decade: (d) => `Años ${d}`,
  decadeAlt: (d) => [String(d), `década de ${d}`, `años ${String(d).slice(2)}`, String(d).slice(2)],
  labels: { auteur: 'Director', annee: 'Año', acteurs: 'Reparto', pays: 'País', prix: 'Premios' },
  animation: 'Película de animación',
  country: (id) => translated(COUNTRIES, id, 'pays de film'),
  award: (id) => translated(AWARDS, id, 'récompense'),
  acteur: {
    question: '¿Quién actúa en esta película?',
    placeholder: 'Nombre del actor o de la actriz',
    mode: { title: 'Película → actor o actriz', desc: '¿Quién interpreta uno de los papeles principales?' },
  },
  modes: {
    auteur: { title: 'Película → director', desc: 'Te damos un título y encuentras a su director.' },
    annee: { title: 'Película → año', example: ['Titanic', '1997'] },
    decennie: { title: 'Película → década', desc: 'Más fácil que el año exacto: los años 1960, 1970, 1980…' },
    oeuvre: { title: 'Director → película', example: ['Hitchcock', 'Psicosis'] },
    melange: { title: 'Mezcla', desc: 'Todas las preguntas, al azar.' },
  },
  review: {
    title: 'Repasar las películas',
    placeholder: 'Buscar un título…',
    cardDesc: (n) => `Las ${n} películas en fichas para girar, para aprender antes de jugar.`,
    column: 'Título',
    hint: 'Elige una fila de la tabla y descubre las respuestas en la ficha.',
  },
};
