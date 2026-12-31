// Textes allemands des États et des cours d'eau des États-Unis.
import type { ThemeTexts, ZoomText } from '../texts';

const whole: ZoomText = { label: 'USA', aria: 'Die ganzen USA zeigen' };

export const etats: ThemeTexts['etats'] = {
  title: 'Geografie der USA',
  tab: 'USA',
  intro: (n) => `Die ${n} Bundesstaaten der USA: wo sie liegen, ihre Hauptstadt und ihre Postabkürzung.`,
  mapLabel: 'Karte der 50 Bundesstaaten der USA, mit Alaska und Hawaii in Nebenkarten',
  credit: 'Kartengrundlage: Natural Earth',
  whole,
  shortcut: { label: 'Nordosten', aria: 'Die kleinen Bundesstaaten im Nordosten vergrößern' },
  statePlaceholder: 'Name des Bundesstaats',
  cityPlaceholder: 'Name der Stadt',
  questions: {
    etmap: 'Finde ihn auf der Karte',
    etnom: 'Welcher Bundesstaat ist auf der Karte markiert?',
    etcap: 'Wie heißt die Hauptstadt dieses Bundesstaats?',
    etville: 'Von welchem Bundesstaat ist diese Stadt die Hauptstadt?',
    etcode: 'Welcher Bundesstaat hat diese Abkürzung?',
  },
  help: {
    etmap: 'Wähle den Bundesstaat. Alaska und Hawaii sind unten links. Vergrößere mit + / − und verschiebe die Karte durch Ziehen.',
    etnom: 'Vergrößere mit + / −, wenn der Bundesstaat schlecht zu sehen ist.',
  },
  modes: {
    etcarte: { title: 'Karte: den Bundesstaat finden', desc: 'Du bekommst einen Namen und wählst den richtigen Bundesstaat.' },
    etnom: { title: 'Karte: den Bundesstaat benennen', desc: 'Ein Bundesstaat leuchtet auf der Karte auf: Wie heißt er?' },
    etcapitale: { title: 'Bundesstaat → Hauptstadt', example: ['Texas', 'Austin'] },
    etville: { title: 'Hauptstadt → Bundesstaat', example: ['Austin', 'Texas'] },
    etcode: { title: 'Abkürzung → Bundesstaat', example: ['TX', 'Texas'] },
    etmelange: { title: 'Mischung', desc: 'Von allem etwas, zufällig, mit der Karte.' },
  },
  labels: { capital: 'Hauptstadt', code: 'Abkürzung' },
  review: {
    title: 'Die Bundesstaaten lernen',
    placeholder: 'Bundesstaat, Hauptstadt oder Abkürzung suchen…',
    cardDesc: (n) => `Die Liste der ${n} Bundesstaaten mit der Karte, zum Lernen vor dem Spielen.`,
    columns: { code: 'Kürzel', state: 'Bundesstaat', capital: 'Hauptstadt' },
    hint: 'Wähle eine Zeile oder einen Bundesstaat auf der Karte.',
  },
};

export const fleuvesUs: ThemeTexts['fleuvesUs'] = {
  title: 'Flüsse der USA',
  tab: 'Flüsse der USA',
  intro: (n) => `${n} große Flüsse der USA: wo sie fließen und wo sie enden. Manche erreichen das Meer, andere münden in einen anderen Fluss.`,
  mapLabel: 'Karte der großen Flüsse der USA',
  credit: 'Kartengrundlage und Flüsse: Natural Earth',
  whole,
  questions: {
    fumap: 'Finde diesen Fluss',
    funame: 'Welcher Fluss ist auf der Karte markiert?',
    fudest: 'In welches Gewässer mündet dieser Fluss?',
  },
  help: {
    fumap: 'Wähle die blaue Linie. Vergrößere mit + / − und verschiebe die Karte durch Ziehen.',
    funame: 'Vergrößere mit + / −, wenn der Fluss schlecht zu sehen ist.',
  },
  flowsInto: (river) => `Der ${river} mündet in…`,
  riverPlaceholder: 'Name des Flusses',
  destPlaceholder: 'Ein Fluss, ein Golf oder ein Ozean',
  modes: {
    fucarte: { title: 'Karte: den Fluss finden', desc: 'Du bekommst einen Namen und wählst die richtige blaue Linie.' },
    funom: { title: 'Karte: den Fluss benennen', desc: 'Ein Fluss leuchtet auf der Karte auf: Wie heißt er?' },
    fudest: { title: 'Fluss → Mündung', example: ['Missouri', 'Mississippi'] },
    fumelange: { title: 'Mischung', desc: 'Die drei Flussspiele, zufällig gemischt.' },
  },
  types: { sea: 'mündet ins Meer', river: 'Nebenfluss' },
  review: {
    title: 'Die Flüsse der USA lernen',
    placeholder: 'Fluss suchen…',
    cardDesc: (n) => `Die ${n} Flüsse und ihre Mündung, mit der Karte.`,
    columns: { river: 'Fluss', type: 'Art', dest: 'Mündet in' },
    hint: 'Wähle eine Zeile oder einen Fluss auf der Karte.',
  },
};
