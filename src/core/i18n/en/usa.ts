// Textes anglais des États et des cours d'eau des États-Unis.
import type { ThemeTexts, ZoomText } from '../texts';

const whole: ZoomText = { label: 'USA', aria: 'Show the whole of the United States' };

export const etats: ThemeTexts['etats'] = {
  title: 'Geography of the United States',
  tab: 'US states',
  intro: (n) => `The ${n} states of the United States: where they are, their capital and their postal abbreviation.`,
  mapLabel: 'Map of the 50 states of the United States, with Alaska and Hawaii as insets',
  credit: 'Base map: Natural Earth',
  whole,
  shortcut: { label: 'Northeast', aria: 'Zoom in on the small states of the Northeast' },
  statePlaceholder: 'Name of the state',
  cityPlaceholder: 'Name of the city',
  questions: {
    etmap: 'Find it on the map',
    etnom: 'Which state is highlighted on the map?',
    etcap: 'What is the capital of this state?',
    etville: 'This city is the capital of which state?',
    etcode: 'Which state has this abbreviation?',
  },
  help: {
    etmap: 'Click on the state. Alaska and Hawaii are at the bottom left. Use the wheel or the + / − buttons to zoom, drag to move.',
    etnom: 'Zoom with + / − if the state is hard to see.',
  },
  modes: {
    etcarte: { title: 'Map: find the state', desc: 'You are given a name, you click on the right state.' },
    etnom: { title: 'Map: name the state', desc: 'A state lights up on the map: what is its name?' },
    etcapitale: { title: 'State → capital', example: ['Texas', 'Austin'] },
    etville: { title: 'Capital → state', example: ['Austin', 'Texas'] },
    etcode: { title: 'Abbreviation → state', example: ['TX', 'Texas'] },
    etmelange: { title: 'Mix', desc: 'A bit of everything at random, map included.' },
  },
  labels: { capital: 'Capital', code: 'Abbreviation' },
  review: {
    title: 'Study the states',
    placeholder: 'Search for a state, a capital, an abbreviation…',
    cardDesc: (n) => `The list of the ${n} states with the map, to learn before you play.`,
    columns: { code: 'Code', state: 'State', capital: 'Capital' },
    hint: 'Click on a row or on the map.',
  },
};

export const fleuvesUs: ThemeTexts['fleuvesUs'] = {
  title: 'Rivers of the United States',
  tab: 'US rivers',
  intro: (n) => `${n} major rivers of the United States: where they run and where they end. Some reach the sea, others flow into another river.`,
  mapLabel: 'Map of the major rivers of the United States',
  credit: 'Base map and rivers: Natural Earth',
  whole,
  questions: {
    fumap: 'Click on this river',
    funame: 'Which river is highlighted on the map?',
    fudest: 'Where does this river end?',
  },
  help: {
    fumap: 'Click on the blue line. Use the wheel or the + / − buttons to zoom, drag to move.',
    funame: 'Zoom with + / − if the river is hard to see.',
  },
  flowsInto: (river) => `${river} flows into…`,
  riverPlaceholder: 'Name of the river',
  destPlaceholder: 'A river, a gulf or an ocean',
  modes: {
    fucarte: { title: 'Map: find the river', desc: 'You are given a name, you click on the right blue line.' },
    funom: { title: 'Map: name the river', desc: 'A river lights up on the map: what is its name?' },
    fudest: { title: 'Where does it end?', example: ['the Missouri', 'the Mississippi'] },
    fumelange: { title: 'Mix', desc: 'The three river games, at random.' },
  },
  types: { sea: 'reaches the sea', river: 'tributary' },
  review: {
    title: 'Study the US rivers',
    placeholder: 'Search for a river…',
    cardDesc: (n) => `The ${n} rivers and where they end, with the map.`,
    columns: { river: 'River', type: 'Type', dest: 'Flows into' },
    hint: 'Click on a row or on the map.',
  },
};
