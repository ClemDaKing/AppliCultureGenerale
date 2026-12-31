// Textes espagnols des deux thèmes sur les pays : drapeaux et culture générale.
import type { ThemeTexts } from '../texts';

export const countries: ThemeTexts['countries'] = {
  continents: {
    'Afrique': 'África',
    'Amérique du Nord': 'América del Norte',
    'Amérique du Sud': 'América del Sur',
    'Asie': 'Asia',
    'Europe': 'Europa',
    'Océanie': 'Oceanía',
  },
  labels: { flag: 'Bandera', country: 'País', capital: 'Capital', currency: 'Moneda', continent: 'Continente' },
  placeholders: { country: 'Nombre del país', capital: 'Nombre de la capital', currency: 'Nombre de la moneda', continent: 'Nombre del continente' },
  drapeaux: {
    title: 'Banderas del mundo',
    tab: 'Banderas',
    intro: (n) => `${n} banderas: los países miembros de la ONU, el Vaticano y Palestina. Empieza por un continente y sigue con el mundo entero.`,
    questions: { flag2name: '¿De qué país es esta bandera?', name2flag: '¿Cuál es la bandera de este país?' },
    modes: {
      drapeau: { title: 'Bandera → país', desc: 'Te mostramos una bandera y encuentras el país.' },
      pays2drapeau: { title: 'País → bandera', example: 'Francia' },
      drapmelange: { title: 'Mezcla', desc: 'Los dos juegos de banderas, al azar.' },
    },
    review: {
      title: 'Repasar las banderas',
      placeholder: 'Buscar un país, un continente…',
      cardDesc: (n) => `Las ${n} banderas y sus países, para aprender antes de jugar.`,
      hint: 'Elige una fila o una bandera.',
    },
  },
  culture: {
    title: 'Cultura general',
    intro: (n) => `Los ${n} países del mundo: su capital, su moneda y su continente. Empieza por un continente y sigue con el mundo entero.`,
    questions: {
      capitale: '¿Cuál es la capital de este país?',
      pays: '¿De qué país es esta capital?',
      monnaie: '¿Cuál es la moneda de este país?',
      continent: '¿En qué continente está este país?',
    },
    modes: {
      cgcapitale: { title: 'País → capital', desc: 'Te damos un país y encuentras su capital.' },
      cgpays: { title: 'Capital → país', example: ['Ottawa', 'Canadá'] },
      cgmonnaie: { title: 'País → moneda', example: ['Japón', 'yen'] },
      cgcontinent: { title: 'País → continente', example: ['Perú', 'América del Sur'] },
      cgmelange: { title: 'Mezcla', desc: 'Capitales, monedas y continentes, al azar.' },
    },
    review: {
      title: 'Repasar los países del mundo',
      placeholder: 'Buscar un país…',
      cardDesc: (n) => `Los ${n} países en fichas para girar, para aprender antes de jugar.`,
      hint: 'Elige una fila de la tabla y descubre las respuestas en la ficha.',
    },
  },
};
