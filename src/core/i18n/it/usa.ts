// Textes italiens des États et des cours d'eau des États-Unis.
import type { ThemeTexts, ZoomText } from '../texts';

const whole: ZoomText = { label: 'USA', aria: 'Mostra tutti gli Stati Uniti' };

export const etats: ThemeTexts['etats'] = {
  title: 'Geografia degli Stati Uniti',
  tab: 'Stati Uniti',
  intro: (n) => `I ${n} Stati degli Stati Uniti: dove si trovano, la capitale e la sigla postale.`,
  mapLabel: 'Mappa dei 50 Stati degli Stati Uniti, con Alaska e Hawaii nei riquadri',
  credit: 'Base cartografica: Natural Earth',
  whole,
  shortcut: { label: 'Nord-est', aria: 'Ingrandisci i piccoli Stati del nord-est' },
  statePlaceholder: 'Nome dello Stato',
  cityPlaceholder: 'Nome della città',
  questions: {
    etmap: 'Trovalo sulla mappa',
    etnom: 'Quale Stato è evidenziato sulla mappa?',
    etcap: 'Qual è la capitale di questo Stato?',
    etville: 'Di quale Stato è capitale questa città?',
    etcode: 'Quale Stato ha questa sigla?',
  },
  help: {
    etmap: 'Scegli lo Stato. Alaska e Hawaii sono in basso a sinistra. Usa i pulsanti + / − per ingrandire e trascina per spostarti.',
    etnom: 'Ingrandisci con + / − se lo Stato si vede male.',
  },
  modes: {
    etcarte: { title: 'Mappa: trova lo Stato', desc: 'Ricevi un nome e scegli lo Stato giusto.' },
    etnom: { title: 'Mappa: nomina lo Stato', desc: 'Si illumina uno Stato sulla mappa: come si chiama?' },
    etcapitale: { title: 'Stato → capitale', example: ['Texas', 'Austin'] },
    etville: { title: 'Capitale → Stato', example: ['Austin', 'Texas'] },
    etcode: { title: 'Sigla → Stato', example: ['TX', 'Texas'] },
    etmelange: { title: 'Misto', desc: "Un po' di tutto, a caso, mappa compresa." },
  },
  labels: { capital: 'Capitale', code: 'Sigla' },
  review: {
    title: 'Ripassa gli Stati',
    placeholder: 'Cerca uno Stato, una capitale, una sigla…',
    cardDesc: (n) => `La lista dei ${n} Stati con la mappa, per imparare prima di giocare.`,
    columns: { code: 'Sigla', state: 'Stato', capital: 'Capitale' },
    hint: 'Scegli una riga o uno Stato sulla mappa.',
  },
};

export const fleuvesUs: ThemeTexts['fleuvesUs'] = {
  title: 'Fiumi degli Stati Uniti',
  tab: 'Fiumi degli Stati Uniti',
  intro: (n) => `${n} grandi fiumi degli Stati Uniti: dove passano e dove finiscono. Alcuni arrivano al mare, altri sfociano in un altro fiume.`,
  mapLabel: 'Mappa dei grandi fiumi degli Stati Uniti',
  credit: 'Base cartografica e fiumi: Natural Earth',
  whole,
  questions: {
    fumap: 'Trova questo fiume',
    funame: 'Quale fiume è evidenziato sulla mappa?',
    fudest: 'Dove sfocia questo fiume?',
  },
  help: {
    fumap: 'Scegli la linea blu. Usa i pulsanti + / − per ingrandire e trascina per spostarti.',
    funame: 'Ingrandisci con + / − se il fiume si vede male.',
  },
  // « raggiunge » se construit sans préposition : les choix gardent leur article (« il Mississippi »).
  flowsInto: (river) => `${river} raggiunge…`,
  riverPlaceholder: 'Nome del fiume',
  destPlaceholder: 'Un fiume, un golfo o un oceano',
  modes: {
    fucarte: { title: 'Mappa: trova il fiume', desc: 'Ricevi un nome e scegli la linea blu giusta.' },
    funom: { title: 'Mappa: nomina il fiume', desc: 'Si illumina un fiume sulla mappa: come si chiama?' },
    fudest: { title: 'Dove sfocia?', example: ['il Missouri', 'il Mississippi'] },
    fumelange: { title: 'Misto', desc: 'I tre giochi dei fiumi, a caso.' },
  },
  types: { sea: 'arriva al mare', river: 'affluente' },
  review: {
    title: 'Ripassa i fiumi degli Stati Uniti',
    placeholder: 'Cerca un fiume…',
    cardDesc: (n) => `I ${n} fiumi e la loro foce, con la mappa.`,
    columns: { river: 'Fiume', type: 'Tipo', dest: 'Foce' },
    hint: 'Scegli una riga o un fiume sulla mappa.',
  },
};
