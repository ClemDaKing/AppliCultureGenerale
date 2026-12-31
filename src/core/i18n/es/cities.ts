// Textes espagnols des cartes muettes des villes, déduits des mots de la division administrative.
import { capitalize } from '../../normalize';
import type { CityTexts, CityThemeId, ZoomText } from '../texts';

interface Words {
  /** « de Francia », « del Reino Unido » */
  readonly of: string;
  readonly mapLabel: string;
  readonly whole: string;
  readonly shortcut?: ZoomText;
  /** Précision ajoutée à l'aide de la carte (médaillons…). */
  readonly help?: string;
  /** « región », « comunidad autónoma », « estado » */
  readonly division: string;
  /** « una región », « un estado » */
  readonly one: string;
  /** « Nombre de la región » */
  readonly placeholder: string;
  readonly question?: string;
  /** Statut d'une capitale régionale sur la fiche. */
  readonly capital: string;
}

function cityTexts(w: Words): CityTexts {
  const { division: d } = w;
  return {
    title: `Ciudades ${w.of}`,
    intro: (n) => `Las ${n} principales ciudades ${w.of}: dónde están y en qué ${d} se encuentran.`,
    mapLabel: w.mapLabel,
    credit: 'Mapa base: Natural Earth',
    whole: { label: w.whole, aria: `Mostrar todo el mapa ${w.of}` },
    ...(w.shortcut ? { shortcut: w.shortcut } : {}),
    questions: {
      map: 'Sitúa esta ciudad en el mapa',
      nom: '¿Qué ciudad está resaltada en el mapa?',
      region: w.question ?? `¿En qué ${d} está esta ciudad?`,
    },
    help: {
      map: `Elige el punto de la ciudad.${w.help ? ` ${w.help}` : ''} Usa los botones + / − para ampliar y arrastra para moverte.`,
      nom: 'Amplía con + / − para ver mejor los alrededores.',
    },
    cityPlaceholder: 'Nombre de la ciudad',
    regionPlaceholder: w.placeholder,
    modes: {
      carte: { title: 'Mapa: situar la ciudad', desc: 'Te damos una ciudad y eliges su punto.' },
      nom: { title: 'Mapa: nombrar la ciudad', desc: 'Se ilumina un punto en el mapa: ¿qué ciudad es?' },
      region: `Ciudad → ${d}`,
      melange: { title: 'Mezcla', desc: 'Los tres juegos, al azar, mapa incluido.' },
    },
    regionLabel: capitalize(d),
    keepCase: false,
    statusLabel: 'Estatus',
    capital: 'Capital del país',
    regionCapital: w.capital,
    review: {
      title: `Repasar las ciudades ${w.of}`,
      placeholder: `Buscar una ciudad, ${w.one}…`,
      cardDesc: (n) => `La lista de las ${n} ciudades con el mapa, para aprender antes de jugar.`,
      cityColumn: 'Ciudad',
      hint: 'Elige una fila o un punto del mapa.',
    },
  };
}

const REGION = { division: 'región', one: 'una región', placeholder: 'Nombre de la región', capital: 'Capital de región' } as const;

export const cities: Readonly<Record<CityThemeId, CityTexts>> = {
  'villes-fr': cityTexts({
    ...REGION, of: 'de Francia', whole: 'Francia',
    mapLabel: 'Mapa mudo de la Francia metropolitana y sus regiones, con las ciudades en puntos',
  }),
  'villes-es': cityTexts({
    of: 'de España', whole: 'España', division: 'comunidad autónoma', one: 'una comunidad', placeholder: 'Nombre de la comunidad',
    capital: 'Capital de comunidad autónoma',
    mapLabel: 'Mapa mudo de España y sus comunidades autónomas, con las Canarias abajo a la izquierda y las ciudades en puntos',
    help: 'Las Canarias están abajo a la izquierda.',
  }),
  'villes-de': cityTexts({
    of: 'de Alemania', whole: 'Alemania', division: 'estado federado', one: 'un estado', placeholder: 'Nombre del estado federado',
    capital: 'Capital de estado federado',
    mapLabel: 'Mapa mudo de Alemania y sus estados federados, con las ciudades en puntos',
    shortcut: { label: 'Rin', aria: 'Ampliar las ciudades del Rin y del Ruhr' },
  }),
  'villes-it': cityTexts({
    ...REGION, of: 'de Italia', whole: 'Italia', mapLabel: 'Mapa mudo de Italia y sus regiones, con las ciudades en puntos',
  }),
  'villes-uk': cityTexts({
    ...REGION, of: 'del Reino Unido', whole: 'Reino Unido', capital: 'Capital de nación',
    question: '¿En qué región (o nación) está esta ciudad?',
    mapLabel: 'Mapa mudo del Reino Unido, sus naciones y las regiones inglesas, con las ciudades en puntos',
  }),
  'villes-us': cityTexts({
    of: 'de Estados Unidos', whole: 'EE. UU.', division: 'estado', one: 'un estado', placeholder: 'Nombre del estado',
    capital: 'Capital de estado',
    mapLabel: 'Mapa mudo de Estados Unidos, con Alaska y Hawái en recuadros y las ciudades en puntos',
    shortcut: { label: 'Noreste', aria: 'Ampliar las ciudades del noreste, de Boston a Washington' },
    help: 'Alaska y Hawái están abajo a la izquierda.',
  }),
};
