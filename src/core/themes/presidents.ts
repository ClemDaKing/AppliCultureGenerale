// Thème « Présidents de la Ve République » (typologie chronology-timeline).
import data from '../../data/themes/presidents.json';
import { innerYears, periodLabel, spanOf, yearOf } from '../chrono';
import { canon } from '../normalize';
import { pick } from '../random';
import type { ChronologyTimelineTheme, PresidentItem, QuestionKind, Subject, TextAnswer } from '../types';

/** Durée maximale d'une présidence : deux quinquennats consécutifs. */
const MAX_YEARS = 10;

export const PRESIDENTS: readonly PresidentItem[] = data.map((p) => ({ kind: 'president', id: String(p.rang), ...p }));

const span = (p: PresidentItem) => spanOf(p.debut, p.fin, MAX_YEARS);
const next = (p: PresidentItem) => PRESIDENTS.find((x) => x.rang === p.rang + 1);
const text = (t: string): Subject => ({ kind: 'text', text: t });
const allNames = () => PRESIDENTS.map((p) => p.nom);

/** Réponse : le nom d'un président (tolérance d'orthographe, noms courts acceptés). */
function nameAnswer(target: (p: PresidentItem) => PresidentItem): TextAnswer<PresidentItem> {
  return {
    kind: 'text', exact: false, placeholder: 'Nom du président',
    right: (p) => target(p).nom,
    alt: (p) => target(p).alt,
    pool: allNames,
  };
}

const self = (p: PresidentItem) => p;
const FRISE_HELP = 'La frise va de 1959 à aujourd\'hui ; chaque bloc est une présidence.';

const kinds: Readonly<Record<string, QuestionKind<PresidentItem>>> = {
  place: {
    label: 'Trouvez sa présidence sur la frise',
    map: 'show',
    help: FRISE_HELP,
    answer: { kind: 'click' },
    subject: (p) => text(p.nom),
  },
  mute: {
    label: 'Frise muette : qui était président pendant la période en couleur ?',
    map: 'lit',
    help: FRISE_HELP,
    subject: () => ({ kind: 'none' }),
    answer: nameAnswer(self),
  },
  annee: {
    label: 'Qui était président de la République cette année-là ?',
    map: 'none',
    help: '',
    subject: (p, rng) => text(String(pick(rng, innerYears(span(p))))),
    answer: nameAnswer(self),
  },
  debut: {
    label: 'En quelle année est-il devenu président ?',
    map: 'none',
    help: '',
    subject: (p) => text(p.nom),
    answer: {
      kind: 'text', exact: true, placeholder: 'Année, ex. : 1981',
      right: (p) => String(yearOf(p.debut)),
      alt: (p) => p.anneeAlt,
      pool: () => PRESIDENTS.map((x) => String(yearOf(x.debut))),
    },
  },
  succ: {
    label: 'Qui lui a succédé ?',
    map: 'none',
    help: '',
    subject: (p) => text(p.nom),
    eligible: (p) => next(p) !== undefined,
    answer: nameAnswer((p) => next(p) ?? p),
  },
};

export const presidents: ChronologyTimelineTheme<PresidentItem> = {
  typology: 'chronology-timeline',
  id: 'presidents',
  title: 'Présidents de la République',
  tab: 'Présidents',
  intro: `Les ${PRESIDENTS.length} présidents de la Ve République, de Charles de Gaulle à Emmanuel Macron : leur ordre et leurs dates. Les intérims d'Alain Poher (1969 et 1974) ne sont pas comptés.`,
  items: PRESIDENTS,
  kinds,
  settings: [],
  range: { start: 1958, end: 2028 },
  ticks: [1960, 1970, 1980, 1990, 2000, 2010, 2020],
  modes: [
    { id: 'pfrise', title: 'Placer sur la frise', kinds: ['place'], desc: 'On vous donne un président, vous cliquez sur sa période.', big: true },
    { id: 'pmuette', title: 'Frise muette', kinds: ['mute'], desc: 'Une période s\'allume sur la frise vide : qui était président ?' },
    { id: 'pannee', title: 'Année → président', kinds: ['annee'], example: [text('1990'), text('Mitterrand')] },
    { id: 'pdebut', title: 'Président → année', kinds: ['debut'], example: [text('Chirac'), text('1995')] },
    { id: 'psucc', title: 'Qui lui a succédé ?', kinds: ['succ'], example: [text('Pompidou'), text('Giscard')] },
    { id: 'pmelange', title: 'Mélange', kinds: ['place', 'mute', 'annee', 'debut', 'succ'], desc: 'Un peu de tout, au hasard, frise comprise.' },
  ],
  pool: () => PRESIDENTS,
  spanOf: span,
  barLabel: (p) => p.court,
  hoverLabel: (p) => `${p.nom} · ${periodLabel(p.debut, p.fin)}`,
  fiche: (p) => ({ kind: 'president', rang: p.rang, nom: p.nom, periode: periodLabel(p.debut, p.fin), mandats: p.mandats }),
  pickedName: (p) => p.nom,
  review: {
    title: 'Réviser les présidents',
    placeholder: 'Chercher un nom, une année…',
    cardDesc: `Les ${PRESIDENTS.length} présidents sur la frise, pour apprendre avant de jouer.`,
    columns: ['N°', 'Président', 'Période', 'Mandats'],
    hint: 'Cliquez sur une ligne ou sur la frise.',
    cells: (p) => [
      { text: String(p.rang), style: 'num' },
      { text: p.nom, style: 'strong' },
      { text: periodLabel(p.debut, p.fin), style: 'plain' },
      { text: String(p.mandats), style: 'plain' },
    ],
    searchKey: (p) => [p.nom, ...p.alt, ...innerYears(span(p)).map(String), String(yearOf(p.debut))].map(canon).join(' '),
  },
};
