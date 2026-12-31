// Textes allemands des cartes muettes des villes, déduits des mots de la division administrative.
import type { CityTexts, CityThemeId, ZoomText } from '../texts';

interface Words {
  /** « in Frankreich », « im Vereinigten Königreich » */
  readonly in: string;
  readonly mapLabel: string;
  readonly whole: string;
  readonly shortcut?: ZoomText;
  /** Précision ajoutée à l'aide de la carte (médaillons…). */
  readonly help?: string;
  /** « Region », « Bundesland » */
  readonly division: string;
  /** « in welcher Region », « in welchem Bundesland » */
  readonly which: string;
  /** « Name der Region » */
  readonly placeholder: string;
  readonly question?: string;
  /** Statut d'une capitale régionale sur la fiche. */
  readonly capital: string;
}

function cityTexts(w: Words): CityTexts {
  const { division: d } = w;
  return {
    title: `Städte ${w.in}`,
    intro: (n) => `Die ${n} wichtigsten Städte ${w.in}: wo sie sind und ${w.which} sie liegen.`,
    mapLabel: w.mapLabel,
    credit: 'Kartengrundlage: Natural Earth',
    whole: { label: w.whole, aria: 'Die ganze Karte zeigen' },
    ...(w.shortcut ? { shortcut: w.shortcut } : {}),
    questions: {
      map: 'Finde diese Stadt auf der Karte',
      nom: 'Welche Stadt ist auf der Karte markiert?',
      region: w.question ?? `I${w.which.slice(1)} liegt diese Stadt?`,
    },
    help: {
      map: `Wähle den Punkt der Stadt.${w.help ? ` ${w.help}` : ''} Vergrößere mit + / − und verschiebe die Karte durch Ziehen.`,
      nom: 'Vergrößere mit + / −, um die Umgebung besser zu sehen.',
    },
    cityPlaceholder: 'Name der Stadt',
    regionPlaceholder: w.placeholder,
    modes: {
      carte: { title: 'Karte: die Stadt finden', desc: 'Du bekommst eine Stadt und wählst ihren Punkt.' },
      nom: { title: 'Karte: die Stadt benennen', desc: 'Ein Punkt leuchtet auf der Karte auf: Welche Stadt ist es?' },
      region: `Stadt → ${d}`,
      melange: { title: 'Mischung', desc: 'Die drei Spiele, zufällig, mit der Karte.' },
    },
    regionLabel: d,
    keepCase: true,
    statusLabel: 'Status',
    capital: 'Hauptstadt des Landes',
    regionCapital: w.capital,
    review: {
      title: `Die Städte ${w.in} lernen`,
      placeholder: `Stadt oder ${d} suchen…`,
      cardDesc: (n) => `Die Liste der ${n} Städte mit der Karte, zum Lernen vor dem Spielen.`,
      cityColumn: 'Stadt',
      hint: 'Wähle eine Zeile oder einen Punkt auf der Karte.',
    },
  };
}

const REGION = { division: 'Region', which: 'in welcher Region', placeholder: 'Name der Region', capital: 'Hauptstadt der Region' } as const;

export const cities: Readonly<Record<CityThemeId, CityTexts>> = {
  'villes-fr': cityTexts({
    ...REGION, in: 'in Frankreich', whole: 'Frankreich',
    mapLabel: 'Stumme Karte des französischen Mutterlands und seiner Regionen, mit den Städten als Punkten',
  }),
  'villes-es': cityTexts({
    in: 'in Spanien', whole: 'Spanien', division: 'Autonome Gemeinschaft', which: 'in welcher Autonomen Gemeinschaft',
    placeholder: 'Name der Gemeinschaft', capital: 'Hauptstadt der Autonomen Gemeinschaft',
    mapLabel: 'Stumme Karte Spaniens und seiner Autonomen Gemeinschaften, mit den Kanaren unten links und den Städten als Punkten',
    help: 'Die Kanaren sind unten links.',
  }),
  'villes-de': cityTexts({
    in: 'in Deutschland', whole: 'Deutschland', division: 'Bundesland', which: 'in welchem Bundesland',
    placeholder: 'Name des Bundeslands', capital: 'Landeshauptstadt',
    mapLabel: 'Stumme Karte Deutschlands und seiner Bundesländer, mit den Städten als Punkten',
    shortcut: { label: 'Rhein', aria: 'Die Städte an Rhein und Ruhr vergrößern' },
  }),
  'villes-it': cityTexts({
    ...REGION, in: 'in Italien', whole: 'Italien', mapLabel: 'Stumme Karte Italiens und seiner Regionen, mit den Städten als Punkten',
  }),
  'villes-uk': cityTexts({
    ...REGION, in: 'im Vereinigten Königreich', whole: 'Vereinigtes Königreich', capital: 'Hauptstadt des Landesteils',
    question: 'In welcher Region (oder welchem Landesteil) liegt diese Stadt?',
    mapLabel: 'Stumme Karte des Vereinigten Königreichs, seiner Landesteile und der englischen Regionen, mit den Städten als Punkten',
  }),
  'villes-us': cityTexts({
    in: 'in den USA', whole: 'USA', division: 'Bundesstaat', which: 'in welchem Bundesstaat',
    placeholder: 'Name des Bundesstaats', capital: 'Hauptstadt des Bundesstaats',
    mapLabel: 'Stumme Karte der USA, mit Alaska und Hawaii in Nebenkarten und den Städten als Punkten',
    shortcut: { label: 'Nordosten', aria: 'Die Städte im Nordosten vergrößern, von Boston bis Washington' },
    help: 'Alaska und Hawaii sind unten links.',
  }),
};
