// Textes espagnols des États et des cours d'eau des États-Unis.
import type { ThemeTexts, ZoomText } from '../texts';

const whole: ZoomText = { label: 'EE. UU.', aria: 'Mostrar todo Estados Unidos' };

export const etats: ThemeTexts['etats'] = {
  title: 'Geografía de Estados Unidos',
  tab: 'Estados Unidos',
  intro: (n) => `Los ${n} estados de Estados Unidos: dónde están, su capital y su abreviatura postal.`,
  mapLabel: 'Mapa de los 50 estados de Estados Unidos, con Alaska y Hawái en recuadros',
  credit: 'Mapa base: Natural Earth',
  whole,
  shortcut: { label: 'Noreste', aria: 'Ampliar los pequeños estados del noreste' },
  statePlaceholder: 'Nombre del estado',
  cityPlaceholder: 'Nombre de la ciudad',
  questions: {
    etmap: 'Encuéntralo en el mapa',
    etnom: '¿Qué estado está resaltado en el mapa?',
    etcap: '¿Cuál es la capital de este estado?',
    etville: '¿De qué estado es capital esta ciudad?',
    etcode: '¿Qué estado tiene esta abreviatura?',
  },
  help: {
    etmap: 'Elige el estado. Alaska y Hawái están abajo a la izquierda. Usa los botones + / − para ampliar y arrastra para moverte.',
    etnom: 'Amplía con + / − si cuesta ver el estado.',
  },
  modes: {
    etcarte: { title: 'Mapa: encontrar el estado', desc: 'Te damos un nombre y eliges el estado correcto.' },
    etnom: { title: 'Mapa: nombrar el estado', desc: 'Se ilumina un estado en el mapa: ¿cómo se llama?' },
    etcapitale: { title: 'Estado → capital', example: ['Texas', 'Austin'] },
    etville: { title: 'Capital → estado', example: ['Austin', 'Texas'] },
    etcode: { title: 'Abreviatura → estado', example: ['TX', 'Texas'] },
    etmelange: { title: 'Mezcla', desc: 'Un poco de todo, al azar, mapa incluido.' },
  },
  labels: { capital: 'Capital', code: 'Abreviatura' },
  review: {
    title: 'Repasar los estados',
    placeholder: 'Buscar un estado, una capital, una abreviatura…',
    cardDesc: (n) => `La lista de los ${n} estados con el mapa, para aprender antes de jugar.`,
    columns: { code: 'Código', state: 'Estado', capital: 'Capital' },
    hint: 'Elige una fila o un estado del mapa.',
  },
};

export const fleuvesUs: ThemeTexts['fleuvesUs'] = {
  title: 'Ríos de Estados Unidos',
  tab: 'Ríos de EE. UU.',
  intro: (n) => `${n} grandes ríos de Estados Unidos: por dónde pasan y dónde terminan. Unos llegan al mar y otros desembocan en otro río.`,
  mapLabel: 'Mapa de los grandes ríos de Estados Unidos',
  credit: 'Mapa base y ríos: Natural Earth',
  whole,
  questions: {
    fumap: 'Encuentra este río',
    funame: '¿Qué río está resaltado en el mapa?',
    fudest: '¿Dónde desemboca este río?',
  },
  help: {
    fumap: 'Elige la línea azul. Usa los botones + / − para ampliar y arrastra para moverte.',
    funame: 'Amplía con + / − si cuesta ver el río.',
  },
  flowsInto: (river) => `${river} desemboca en…`,
  riverPlaceholder: 'Nombre del río',
  destPlaceholder: 'Un río, un golfo o un océano',
  modes: {
    fucarte: { title: 'Mapa: encontrar el río', desc: 'Te damos un nombre y eliges la línea azul correcta.' },
    funom: { title: 'Mapa: nombrar el río', desc: 'Se ilumina un río en el mapa: ¿cómo se llama?' },
    fudest: { title: '¿Dónde desemboca?', example: ['el Misuri', 'el Misisipi'] },
    fumelange: { title: 'Mezcla', desc: 'Los tres juegos de ríos, al azar.' },
  },
  types: { sea: 'llega al mar', river: 'afluente' },
  review: {
    title: 'Repasar los ríos de Estados Unidos',
    placeholder: 'Buscar un río…',
    cardDesc: (n) => `Los ${n} ríos y su desembocadura, con el mapa.`,
    columns: { river: 'Río', type: 'Tipo', dest: 'Desemboca en' },
    hint: 'Elige una fila o un río del mapa.',
  },
};
