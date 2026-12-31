// Textes allemands des deux thèmes sur les pays : drapeaux et culture générale.
import type { ThemeTexts } from '../texts';

export const countries: ThemeTexts['countries'] = {
  continents: {
    'Afrique': 'Afrika',
    'Amérique du Nord': 'Nordamerika',
    'Amérique du Sud': 'Südamerika',
    'Asie': 'Asien',
    'Europe': 'Europa',
    'Océanie': 'Ozeanien',
  },
  labels: { flag: 'Flagge', country: 'Land', capital: 'Hauptstadt', currency: 'Währung', continent: 'Kontinent' },
  placeholders: { country: 'Name des Landes', capital: 'Name der Hauptstadt', currency: 'Name der Währung', continent: 'Name des Kontinents' },
  drapeaux: {
    title: 'Flaggen der Welt',
    tab: 'Flaggen',
    intro: (n) => `${n} Flaggen: die Mitgliedstaaten der UNO, die Vatikanstadt und Palästina. Beginne mit einem Kontinent und mach mit der ganzen Welt weiter.`,
    questions: { flag2name: 'Zu welchem Land gehört diese Flagge?', name2flag: 'Welche Flagge hat dieses Land?' },
    modes: {
      drapeau: { title: 'Flagge → Land', desc: 'Du siehst eine Flagge und findest das Land.' },
      pays2drapeau: { title: 'Land → Flagge', example: 'Frankreich' },
      drapmelange: { title: 'Mischung', desc: 'Die zwei Flaggenspiele, zufällig gemischt.' },
    },
    review: {
      title: 'Die Flaggen lernen',
      placeholder: 'Land oder Kontinent suchen…',
      cardDesc: (n) => `Die ${n} Flaggen und ihre Länder, zum Lernen vor dem Spielen.`,
      hint: 'Wähle eine Zeile oder eine Flagge.',
    },
  },
  culture: {
    title: 'Allgemeinwissen',
    intro: (n) => `Die ${n} Länder der Welt: ihre Hauptstadt, ihre Währung und ihr Kontinent. Beginne mit einem Kontinent und mach mit der ganzen Welt weiter.`,
    questions: {
      capitale: 'Wie heißt die Hauptstadt dieses Landes?',
      pays: 'Zu welchem Land gehört diese Hauptstadt?',
      monnaie: 'Welche Währung hat dieses Land?',
      continent: 'Auf welchem Kontinent liegt dieses Land?',
    },
    modes: {
      cgcapitale: { title: 'Land → Hauptstadt', desc: 'Du bekommst ein Land und findest seine Hauptstadt.' },
      cgpays: { title: 'Hauptstadt → Land', example: ['Ottawa', 'Kanada'] },
      cgmonnaie: { title: 'Land → Währung', example: ['Japan', 'Yen'] },
      cgcontinent: { title: 'Land → Kontinent', example: ['Peru', 'Südamerika'] },
      cgmelange: { title: 'Mischung', desc: 'Hauptstädte, Währungen und Kontinente, zufällig gemischt.' },
    },
    review: {
      title: 'Die Länder der Welt lernen',
      placeholder: 'Land suchen…',
      cardDesc: (n) => `Die ${n} Länder auf Karteikarten, zum Lernen vor dem Spielen.`,
      hint: 'Wähle eine Zeile der Tabelle und decke die Antworten auf der Karte auf.',
    },
  },
};
