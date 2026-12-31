// Textes italiens du tableau périodique et des os du corps.
import type { ThemeTexts } from '../texts';

export const tableau: ThemeTexts['tableau'] = {
  title: 'Tavola periodica',
  intro: (n) => `I ${n} elementi chimici: il simbolo, il numero atomico e il posto nella tavola. Comincia dai primi 20.`,
  familles: {
    'alcalin': 'metallo alcalino',
    'alcalino-terreux': 'metallo alcalino-terroso',
    'transition': 'metallo di transizione',
    'lanthanide': 'lantanide',
    'actinide': 'attinide',
    'metal-pauvre': 'metallo del blocco p',
    'metalloide': 'semimetallo',
    'non-metal': 'non metallo',
    'halogene': 'alogeno',
    'gaz-noble': 'gas nobile',
  },
  namePlaceholder: "Nome dell'elemento",
  symbolPlaceholder: 'p. es. Fe',
  questions: {
    cell: 'Trova la sua casella nella tavola',
    mute: 'Tavola muta: quale elemento è evidenziato?',
    sym2nom: 'Quale elemento ha questo simbolo?',
    nom2sym: 'Qual è il simbolo di questo elemento?',
    z2nom: 'Quale elemento ha questo numero atomico?',
  },
  help: {
    cell: 'Scegli la casella. Su uno schermo piccolo, fai scorrere la tavola.',
    mute: 'La casella evidenziata indica il posto: periodo (riga) e gruppo (colonna).',
  },
  iron: 'Ferro',
  modes: {
    tcase: { title: 'Trova la casella', desc: 'Ricevi un elemento e scegli la sua casella.' },
    tmuet: { title: 'Tavola muta', desc: 'Si illumina una casella della tavola vuota: che elemento è?' },
    tsym2nom: 'Simbolo → nome',
    tnom2sym: 'Nome → simbolo',
    tz2nom: 'Numero atomico → elemento',
    tmelange: { title: 'Misto', desc: "Un po' di tutto, a caso, tavola compresa." },
  },
  review: {
    title: 'Ripassa la tavola periodica',
    placeholder: 'Cerca un nome, un simbolo, una famiglia…',
    cardDesc: (n) => `I ${n} elementi con la tavola, per imparare prima di giocare.`,
    symbol: 'Simbolo',
    element: 'Elemento',
    family: 'Famiglia',
    hint: 'Scegli una riga o una casella della tavola.',
  },
};

export const os: ThemeTexts['os'] = {
  title: 'Ossa del corpo umano',
  tab: 'Ossa',
  intro: (n) => `${n} ossa e gruppi di ossa dello scheletro: dove si trovano e come si chiamano.`,
  mapLabel: 'Scheletro umano visto di fronte',
  credit: 'Disegno: LadyofHats (pubblico dominio)',
  whole: { label: 'Scheletro', aria: 'Mostra tutto lo scheletro' },
  bonePlaceholder: "Nome dell'osso",
  questions: {
    osmap: 'Trova questo osso sullo scheletro',
    osnom: 'Quale osso è evidenziato sullo scheletro?',
    osdesc: 'Che osso è?',
  },
  help: {
    osmap: "Scegli l'osso, a sinistra o a destra. Usa i pulsanti + / − per ingrandire e trascina per spostarti.",
    osnom: "Ingrandisci con + / − se l'osso si vede male.",
  },
  modes: {
    oscarte: { title: "Scheletro: trova l'osso", desc: "Ricevi un nome e scegli l'osso giusto." },
    osnom: { title: "Scheletro: nomina l'osso", desc: 'Si illumina un osso dello scheletro: come si chiama?' },
    osdesc: { title: 'Descrizione → osso', example: ['Osso della coscia', 'Femore'] },
    osmelange: { title: 'Misto', desc: 'I tre giochi dello scheletro, a caso.' },
  },
  inShort: 'In breve',
  review: {
    title: 'Ripassa le ossa',
    placeholder: 'Cerca un osso…',
    cardDesc: (n) => `Le ${n} ossa con lo scheletro, per imparare prima di giocare.`,
    column: 'Osso',
    hint: 'Scegli una riga o un osso dello scheletro.',
  },
};
