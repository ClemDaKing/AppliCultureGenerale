// Textes espagnols du tableau périodique et des os du corps.
import type { ThemeTexts } from '../texts';

export const tableau: ThemeTexts['tableau'] = {
  title: 'Tabla periódica',
  intro: (n) => `Los ${n} elementos químicos: su símbolo, su número atómico y su lugar en la tabla. Empieza por los 20 primeros.`,
  familles: {
    'alcalin': 'metal alcalino',
    'alcalino-terreux': 'metal alcalinotérreo',
    'transition': 'metal de transición',
    'lanthanide': 'lantánido',
    'actinide': 'actínido',
    'metal-pauvre': 'metal del bloque p',
    'metalloide': 'metaloide',
    'non-metal': 'no metal',
    'halogene': 'halógeno',
    'gaz-noble': 'gas noble',
  },
  namePlaceholder: 'Nombre del elemento',
  symbolPlaceholder: 'p. ej., Fe',
  questions: {
    cell: 'Encuentra su casilla en la tabla',
    mute: 'Tabla muda: ¿qué elemento está resaltado?',
    sym2nom: '¿Qué elemento tiene este símbolo?',
    nom2sym: '¿Cuál es el símbolo de este elemento?',
    z2nom: '¿Qué elemento tiene este número atómico?',
  },
  help: {
    cell: 'Elige la casilla. En una pantalla pequeña, desplaza la tabla.',
    mute: 'La casilla resaltada indica su lugar: período (fila) y grupo (columna).',
  },
  iron: 'Hierro',
  modes: {
    tcase: { title: 'Encontrar la casilla', desc: 'Te damos un elemento y eliges su casilla.' },
    tmuet: { title: 'Tabla muda', desc: 'Se ilumina una casilla de la tabla vacía: ¿qué elemento es?' },
    tsym2nom: 'Símbolo → nombre',
    tnom2sym: 'Nombre → símbolo',
    tz2nom: 'Número atómico → elemento',
    tmelange: { title: 'Mezcla', desc: 'Un poco de todo, al azar, tabla incluida.' },
  },
  review: {
    title: 'Repasar la tabla periódica',
    placeholder: 'Buscar un nombre, un símbolo, una familia…',
    cardDesc: (n) => `Los ${n} elementos con la tabla, para aprender antes de jugar.`,
    symbol: 'Símbolo',
    element: 'Elemento',
    family: 'Familia',
    hint: 'Elige una fila o una casilla de la tabla.',
  },
};

export const os: ThemeTexts['os'] = {
  title: 'Huesos del cuerpo humano',
  tab: 'Huesos',
  intro: (n) => `${n} huesos y grupos de huesos del esqueleto: dónde están y cómo se llaman.`,
  mapLabel: 'Esqueleto humano visto de frente',
  credit: 'Dibujo: LadyofHats (dominio público)',
  whole: { label: 'Esqueleto', aria: 'Mostrar todo el esqueleto' },
  bonePlaceholder: 'Nombre del hueso',
  questions: {
    osmap: 'Encuentra este hueso en el esqueleto',
    osnom: '¿Qué hueso está resaltado en el esqueleto?',
    osdesc: '¿Qué hueso es este?',
  },
  help: {
    osmap: 'Elige el hueso, a la izquierda o a la derecha. Usa los botones + / − para ampliar y arrastra para moverte.',
    osnom: 'Amplía con + / − si cuesta ver el hueso.',
  },
  modes: {
    oscarte: { title: 'Esqueleto: encontrar el hueso', desc: 'Te damos un nombre y eliges el hueso correcto.' },
    osnom: { title: 'Esqueleto: nombrar el hueso', desc: 'Se ilumina un hueso del esqueleto: ¿cómo se llama?' },
    osdesc: { title: 'Descripción → hueso', example: ['Hueso del muslo', 'Fémur'] },
    osmelange: { title: 'Mezcla', desc: 'Los tres juegos del esqueleto, al azar.' },
  },
  inShort: 'En resumen',
  review: {
    title: 'Repasar los huesos',
    placeholder: 'Buscar un hueso…',
    cardDesc: (n) => `Los ${n} huesos con el esqueleto, para aprender antes de jugar.`,
    column: 'Hueso',
    hint: 'Elige una fila o un hueso del esqueleto.',
  },
};
