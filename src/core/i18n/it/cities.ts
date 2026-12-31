// Textes italiens des cartes muettes des villes, déduits des mots de la division administrative.
import { capitalize } from '../../normalize';
import type { CityTexts, CityThemeId, ZoomText } from '../texts';

interface Words {
  /** « della Francia », « degli Stati Uniti » */
  readonly of: string;
  readonly mapLabel: string;
  readonly whole: string;
  readonly shortcut?: ZoomText;
  /** Précision ajoutée à l'aide de la carte (médaillons…). */
  readonly help?: string;
  /** « regione », « comunità autonoma », « Land » */
  readonly division: string;
  /** « una regione », « uno Stato » */
  readonly one: string;
  /** « Nome della regione » */
  readonly placeholder: string;
  readonly question?: string;
  /** Statut d'une capitale régionale sur la fiche. */
  readonly capital: string;
}

function cityTexts(w: Words): CityTexts {
  const { division: d } = w;
  return {
    title: `Città ${w.of}`,
    intro: (n) => `Le ${n} principali città ${w.of}: dove sono e in quale ${d} si trovano.`,
    mapLabel: w.mapLabel,
    credit: 'Base cartografica: Natural Earth',
    whole: { label: w.whole, aria: `Mostra tutta la mappa ${w.of}` },
    ...(w.shortcut ? { shortcut: w.shortcut } : {}),
    questions: {
      map: 'Trova questa città sulla mappa',
      nom: 'Quale città è evidenziata sulla mappa?',
      region: w.question ?? `In quale ${d} si trova questa città?`,
    },
    help: {
      map: `Scegli il punto della città.${w.help ? ` ${w.help}` : ''} Usa i pulsanti + / − per ingrandire e trascina per spostarti.`,
      nom: 'Ingrandisci con + / − per vedere meglio i dintorni.',
    },
    cityPlaceholder: 'Nome della città',
    regionPlaceholder: w.placeholder,
    modes: {
      carte: { title: 'Mappa: trova la città', desc: 'Ricevi una città e scegli il suo punto.' },
      nom: { title: 'Mappa: nomina la città', desc: 'Si illumina un punto sulla mappa: che città è?' },
      region: `Città → ${d}`,
      melange: { title: 'Misto', desc: 'I tre giochi, a caso, mappa compresa.' },
    },
    regionLabel: capitalize(d),
    // « Land » et « Stato » gardent leur majuscule dans une phrase.
    keepCase: d === capitalize(d),
    statusLabel: 'Status',
    capital: 'Capitale del Paese',
    regionCapital: w.capital,
    review: {
      title: `Ripassa le città ${w.of}`,
      placeholder: `Cerca una città, ${w.one}…`,
      cardDesc: (n) => `La lista delle ${n} città con la mappa, per imparare prima di giocare.`,
      cityColumn: 'Città',
      hint: 'Scegli una riga o un punto sulla mappa.',
    },
  };
}

const REGION = { division: 'regione', one: 'una regione', placeholder: 'Nome della regione', capital: 'Capoluogo di regione' } as const;

export const cities: Readonly<Record<CityThemeId, CityTexts>> = {
  'villes-fr': cityTexts({
    ...REGION, of: 'della Francia', whole: 'Francia',
    mapLabel: 'Mappa muta della Francia metropolitana e delle sue regioni, con le città come punti',
  }),
  'villes-es': cityTexts({
    of: 'della Spagna', whole: 'Spagna', division: 'comunità autonoma', one: 'una comunità', placeholder: 'Nome della comunità',
    capital: 'Capoluogo di comunità autonoma',
    mapLabel: 'Mappa muta della Spagna e delle sue comunità autonome, con le Canarie in basso a sinistra e le città come punti',
    help: 'Le Canarie sono in basso a sinistra.',
  }),
  'villes-de': cityTexts({
    of: 'della Germania', whole: 'Germania', division: 'Land', one: 'un Land', placeholder: 'Nome del Land',
    capital: 'Capitale di Land',
    mapLabel: 'Mappa muta della Germania e dei suoi Länder, con le città come punti',
    shortcut: { label: 'Reno', aria: 'Ingrandisci le città del Reno e della Ruhr' },
  }),
  'villes-it': cityTexts({
    ...REGION, of: "d'Italia", whole: 'Italia', mapLabel: "Mappa muta dell'Italia e delle sue regioni, con le città come punti",
  }),
  'villes-uk': cityTexts({
    ...REGION, of: 'del Regno Unito', whole: 'Regno Unito', capital: 'Capitale di nazione',
    question: 'In quale regione (o nazione) si trova questa città?',
    mapLabel: 'Mappa muta del Regno Unito, delle sue nazioni e delle regioni inglesi, con le città come punti',
  }),
  'villes-us': cityTexts({
    of: 'degli Stati Uniti', whole: 'USA', division: 'Stato', one: 'uno Stato', placeholder: 'Nome dello Stato',
    capital: 'Capitale di Stato',
    mapLabel: 'Mappa muta degli Stati Uniti, con Alaska e Hawaii nei riquadri e le città come punti',
    shortcut: { label: 'Nord-est', aria: 'Ingrandisci le città del nord-est, da Boston a Washington' },
    help: 'Alaska e Hawaii sono in basso a sinistra.',
  }),
};
