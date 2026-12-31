// Textes allemands du tableau périodique et des os du corps.
import type { ThemeTexts } from '../texts';

export const tableau: ThemeTexts['tableau'] = {
  title: 'Periodensystem',
  intro: (n) => `Die ${n} chemischen Elemente: ihr Symbol, ihre Ordnungszahl und ihr Platz im Periodensystem. Beginne mit den ersten 20.`,
  familles: {
    'alcalin': 'Alkalimetall',
    'alcalino-terreux': 'Erdalkalimetall',
    'transition': 'Übergangsmetall',
    'lanthanide': 'Lanthanoid',
    'actinide': 'Actinoid',
    'metal-pauvre': 'Metall der p-Gruppe',
    'metalloide': 'Halbmetall',
    'non-metal': 'Nichtmetall',
    'halogene': 'Halogen',
    'gaz-noble': 'Edelgas',
  },
  namePlaceholder: 'Name des Elements',
  symbolPlaceholder: 'z. B. Fe',
  questions: {
    cell: 'Finde das Feld dieses Elements',
    mute: 'Stummes Periodensystem: Welches Element ist markiert?',
    sym2nom: 'Welches Element hat dieses Symbol?',
    nom2sym: 'Welches Symbol hat dieses Element?',
    z2nom: 'Welches Element hat diese Ordnungszahl?',
  },
  help: {
    cell: 'Wähle das Feld. Auf einem kleinen Bildschirm kannst du die Tabelle verschieben.',
    mute: 'Das markierte Feld zeigt den Platz: Periode (Zeile) und Gruppe (Spalte).',
  },
  iron: 'Eisen',
  modes: {
    tcase: { title: 'Das Feld finden', desc: 'Du bekommst ein Element und wählst sein Feld.' },
    tmuet: { title: 'Stummes Periodensystem', desc: 'Ein Feld der leeren Tabelle leuchtet auf: Welches Element ist es?' },
    tsym2nom: 'Symbol → Name',
    tnom2sym: 'Name → Symbol',
    tz2nom: 'Ordnungszahl → Element',
    tmelange: { title: 'Mischung', desc: 'Von allem etwas, zufällig, mit der Tabelle.' },
  },
  review: {
    title: 'Das Periodensystem lernen',
    placeholder: 'Name, Symbol oder Familie suchen…',
    cardDesc: (n) => `Die ${n} Elemente mit der Tabelle, zum Lernen vor dem Spielen.`,
    symbol: 'Symbol',
    element: 'Element',
    family: 'Familie',
    hint: 'Wähle eine Zeile oder ein Feld der Tabelle.',
  },
};

export const os: ThemeTexts['os'] = {
  title: 'Knochen des menschlichen Körpers',
  tab: 'Knochen',
  intro: (n) => `${n} Knochen und Knochengruppen des Skeletts: wo sie liegen und wie sie heißen.`,
  mapLabel: 'Menschliches Skelett von vorn',
  credit: 'Zeichnung: LadyofHats (gemeinfrei)',
  whole: { label: 'Skelett', aria: 'Das ganze Skelett zeigen' },
  bonePlaceholder: 'Name des Knochens',
  questions: {
    osmap: 'Finde diesen Knochen am Skelett',
    osnom: 'Welcher Knochen ist am Skelett markiert?',
    osdesc: 'Welcher Knochen ist das?',
  },
  help: {
    osmap: 'Wähle den Knochen, links oder rechts. Vergrößere mit + / − und verschiebe das Bild durch Ziehen.',
    osnom: 'Vergrößere mit + / −, wenn der Knochen schlecht zu sehen ist.',
  },
  modes: {
    oscarte: { title: 'Skelett: den Knochen finden', desc: 'Du bekommst einen Namen und wählst den richtigen Knochen.' },
    osnom: { title: 'Skelett: den Knochen benennen', desc: 'Ein Knochen des Skeletts leuchtet auf: Wie heißt er?' },
    osdesc: { title: 'Beschreibung → Knochen', example: ['Längster Knochen', 'Oberschenkelknochen'] },
    osmelange: { title: 'Mischung', desc: 'Die drei Skelettspiele, zufällig gemischt.' },
  },
  inShort: 'Kurz gesagt',
  review: {
    title: 'Die Knochen lernen',
    placeholder: 'Knochen suchen…',
    cardDesc: (n) => `Die ${n} Knochen mit dem Skelett, zum Lernen vor dem Spielen.`,
    column: 'Knochen',
    hint: 'Wähle eine Zeile oder einen Knochen des Skeletts.',
  },
};
