// Textes italiens des deux thèmes sur les pays : drapeaux et culture générale.
import type { ThemeTexts } from '../texts';

export const countries: ThemeTexts['countries'] = {
  continents: {
    'Afrique': 'Africa',
    'Amérique du Nord': 'America del Nord',
    'Amérique du Sud': 'America del Sud',
    'Asie': 'Asia',
    'Europe': 'Europa',
    'Océanie': 'Oceania',
  },
  labels: { flag: 'Bandiera', country: 'Paese', capital: 'Capitale', currency: 'Moneta', continent: 'Continente' },
  placeholders: { country: 'Nome del Paese', capital: 'Nome della capitale', currency: 'Nome della moneta', continent: 'Nome del continente' },
  drapeaux: {
    title: 'Bandiere del mondo',
    tab: 'Bandiere',
    intro: (n) => `${n} bandiere: i Paesi membri dell'ONU, il Vaticano e la Palestina. Comincia da un continente e prosegui con il mondo intero.`,
    questions: { flag2name: 'Di quale Paese è questa bandiera?', name2flag: 'Qual è la bandiera di questo Paese?' },
    modes: {
      drapeau: { title: 'Bandiera → Paese', desc: 'Vedi una bandiera e trovi il Paese.' },
      pays2drapeau: { title: 'Paese → bandiera', example: 'Francia' },
      drapmelange: { title: 'Misto', desc: 'I due giochi delle bandiere, a caso.' },
    },
    review: {
      title: 'Ripassa le bandiere',
      placeholder: 'Cerca un Paese, un continente…',
      cardDesc: (n) => `Le ${n} bandiere e i loro Paesi, per imparare prima di giocare.`,
      hint: 'Scegli una riga o una bandiera.',
    },
  },
  culture: {
    title: 'Cultura generale',
    intro: (n) => `I ${n} Paesi del mondo: la capitale, la moneta e il continente. Comincia da un continente e prosegui con il mondo intero.`,
    questions: {
      capitale: 'Qual è la capitale di questo Paese?',
      pays: 'Di quale Paese è questa capitale?',
      monnaie: 'Qual è la moneta di questo Paese?',
      continent: 'In quale continente si trova questo Paese?',
    },
    modes: {
      cgcapitale: { title: 'Paese → capitale', desc: 'Ricevi un Paese e trovi la sua capitale.' },
      cgpays: { title: 'Capitale → Paese', example: ['Ottawa', 'Canada'] },
      cgmonnaie: { title: 'Paese → moneta', example: ['Giappone', 'yen'] },
      cgcontinent: { title: 'Paese → continente', example: ['Perù', 'America del Sud'] },
      cgmelange: { title: 'Misto', desc: 'Capitali, monete e continenti, a caso.' },
    },
    review: {
      title: 'Ripassa i Paesi del mondo',
      placeholder: 'Cerca un Paese…',
      cardDesc: (n) => `I ${n} Paesi in schede da girare, per imparare prima di giocare.`,
      hint: 'Scegli una riga della tabella e scopri le risposte sulla scheda.',
    },
  },
};
