// Textes allemands du cinéma. Pays et récompenses sont identifiés par leur nom français.
import { translated } from '../data';
import type { WorkTexts } from '../texts';

const COUNTRIES: Readonly<Record<string, string>> = {
  'Algérie': 'Algerien', 'Allemagne': 'Deutschland', 'Australie': 'Australien', 'Autriche': 'Österreich', 'Belgique': 'Belgien',
  'Brésil': 'Brasilien', 'Canada': 'Kanada', 'Chine': 'China', 'Corée du Sud': 'Südkorea', 'Danemark': 'Dänemark',
  'Espagne': 'Spanien', 'France': 'Frankreich', 'Grèce': 'Griechenland', 'Hong Kong': 'Hongkong', 'Inde': 'Indien', 'Iran': 'Iran',
  'Irlande': 'Irland', 'Italie': 'Italien', 'Japon': 'Japan', 'Luxembourg': 'Luxemburg', 'Mauritanie': 'Mauretanien',
  'Mexique': 'Mexiko', 'Norvège': 'Norwegen', 'Nouvelle-Zélande': 'Neuseeland', 'Pologne': 'Polen', 'Roumanie': 'Rumänien',
  'Royaume-Uni': 'Vereinigtes Königreich', 'Suède': 'Schweden', 'Suisse': 'Schweiz', 'Sénégal': 'Senegal', 'Taïwan': 'Taiwan',
  'Tchécoslovaquie': 'Tschechoslowakei', 'Tchéquie': 'Tschechien', 'Thaïlande': 'Thailand', 'Turquie': 'Türkei',
  'Union soviétique': 'Sowjetunion', 'Yougoslavie': 'Jugoslawien', 'États-Unis': 'USA',
};
const AWARDS: Readonly<Record<string, string>> = {
  'Oscar du meilleur film': 'Oscar für den besten Film',
  'Palme d’or': 'Goldene Palme',
  'Grand Prix du Festival de Cannes': 'Großer Preis der Filmfestspiele von Cannes',
  'César du meilleur film': 'César für den besten Film',
};

export const cinema: WorkTexts = {
  title: 'Kino',
  tab: 'Kino',
  intro: (n) => `${n} Filme, die Kinogeschichte geschrieben haben, darunter alle Gewinner des Oscars für den besten Film, der Goldenen Palme und des César für den besten Film. Einstellung: französische, nicht französische oder preisgekrönte Filme.`,
  questions: {
    auteur: 'Wer führte bei diesem Film Regie?',
    annee: 'In welchem Jahr kam dieser Film heraus?',
    decennie: 'Aus welchem Jahrzehnt stammt dieser Film?',
    oeuvre: 'Welcher Film ist von…',
  },
  ofAuthor: (name) => `${name}?`,
  placeholders: { auteur: 'Wer führte Regie?', annee: 'Jahr, z. B. 1985', decennie: 'Jahrzehnt, z. B. 1980', oeuvre: 'Titel des Films' },
  decade: (d) => `${d}er-Jahre`,
  decadeAlt: (d) => [String(d), `${d}er`, `${String(d).slice(2)}er-Jahre`, `${String(d).slice(2)}er`, String(d).slice(2)],
  labels: { auteur: 'Regie', annee: 'Jahr', acteurs: 'Besetzung', pays: 'Land', prix: 'Preise' },
  animation: 'Animationsfilm',
  country: (id) => translated(COUNTRIES, id, 'pays de film'),
  award: (id) => translated(AWARDS, id, 'récompense'),
  acteur: {
    question: 'Wer spielt in diesem Film mit?',
    placeholder: 'Name aus der Besetzung',
    mode: { title: 'Film → Besetzung', desc: 'Wer spielt eine der Hauptrollen?' },
  },
  modes: {
    auteur: { title: 'Film → Regie', desc: 'Du bekommst einen Titel und findest heraus, wer Regie führte.' },
    annee: { title: 'Film → Jahr', example: ['Titanic', '1997'] },
    decennie: { title: 'Film → Jahrzehnt', desc: 'Leichter als das genaue Jahr: die 1960er, 1970er, 1980er…' },
    oeuvre: { title: 'Regie → Film', example: ['Hitchcock', 'Psycho'] },
    melange: { title: 'Mischung', desc: 'Alle Fragen, zufällig gemischt.' },
  },
  review: {
    title: 'Die Filme lernen',
    placeholder: 'Titel suchen…',
    cardDesc: (n) => `Die ${n} Filme auf Karteikarten, zum Lernen vor dem Spielen.`,
    column: 'Titel',
    hint: 'Wähle eine Zeile der Tabelle und decke die Antworten auf der Karte auf.',
  },
};
