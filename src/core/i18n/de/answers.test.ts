// Réponses tapées en allemand : trémas ou « ae, oe, ue », anciens noms, noms locaux et noms français.
import { describe, expect, it } from 'vitest';
import { evaluateTyped, ficheOf, rightAnswer } from '../../question';
import { createRegistry } from '../../registry';
import { de } from '.';

const themes = createRegistry(de);
const ok = (id: string, itemId: string, kindId: string, s: string) => evaluateTyped(themes.get(id), { itemId, kindId }, s)?.ok;

describe('réponses attendues en allemand', () => {
  it.each([
    ['tableau', '26', 'mute', ['Eisen', 'das Eisen', 'Fer']],
    ['tableau', '53', 'mute', ['Iod', 'Jod']],
    ['tableau', '55', 'mute', ['Caesium', 'Cäsium', 'Zäsium']],
    ['tableau', '27', 'mute', ['Cobalt', 'Kobalt']],
    ['culture', 'us', 'capitale', ['Washington, D.C.', 'Washington DC', 'Washington']],
    ['culture', 'cn', 'capitale', ['Peking', 'Beijing']],
    ['culture', 'ua', 'capitale', ['Kiew', 'Kyjiw', 'Kyiv']],
    ['culture', 'md', 'capitale', ['Chișinău', 'Chisinau', 'Kischinau']],
    ['culture', 'mn', 'capitale', ['Ulaanbaatar', 'Ulan Bator']],
    ['culture', 'bj', 'monnaie', ['CFA-Franc', 'franc CFA']],
    ['culture', 'gb', 'monnaie', ['Pfund Sterling', 'Britisches Pfund']],
    ['culture', 'pa', 'monnaie', ['Balboa', 'US-Dollar', 'Amerikanischer Dollar']],
    ['culture', 'us', 'monnaie', ['US-Dollar', 'Amerikanischer Dollar']],
    ['culture', 'gm', 'monnaie', ['Dalasi']],
    ['drapeaux', 'us', 'flag2name', ['Vereinigte Staaten', 'die USA', 'USA', 'Vereinigte Staaten von Amerika']],
    ['drapeaux', 'gb', 'flag2name', ['Vereinigtes Königreich', 'Vereinigtes Koenigreich', 'Großbritannien', 'Grossbritannien']],
    ['drapeaux', 'at', 'flag2name', ['Österreich', 'Oesterreich', 'Autriche']],
    ['drapeaux', 'nl', 'flag2name', ['Niederlande', 'die Niederlande', 'Holland']],
    ['drapeaux', 'ci', 'flag2name', ['Elfenbeinküste', 'Côte d’Ivoire']],
    ['drapeaux', 'ba', 'flag2name', ['Bosnien und Herzegowina', 'Bosnien-Herzegowina']],
    ['drapeaux', 'by', 'flag2name', ['Belarus', 'Weißrussland']],
    ['drapeaux', 'mm', 'flag2name', ['Myanmar', 'Birma', 'Burma']],
    ['drapeaux', 'tt', 'flag2name', ['Trinidad und Tobago', 'Trinidad & Tobago']],
    ['etats', 'CA', 'etcode', ['Kalifornien', 'California']],
    ['etats', 'NC', 'etnom', ['North Carolina', 'Nordkarolina']],
    ['etats', 'NM', 'etnom', ['New Mexico', 'Neumexiko']],
    ['fleuvesus', 'ohio', 'fudest', ['Mississippi', 'der Mississippi', 'den Mississippi']],
    ['fleuvesus', 'mississippi', 'fudest', ['Golf von Mexiko', 'den Golf von Mexiko', 'golfe du Mexique']],
    ['fleuvesus', 'columbia', 'fudest', ['Pazifik', 'Pazifischer Ozean']],
    ['villes-de', 'cologne', 'vdenom', ['Köln', 'Koeln', 'Cologne']],
    ['villes-de', 'munich', 'vdenom', ['München', 'Muenchen']],
    ['villes-de', 'francfort', 'vdenom', ['Frankfurt am Main', 'Frankfurt']],
    ['villes-de', 'cologne', 'vdereg', ['Nordrhein-Westfalen']],
    ['villes-es', 'saragosse', 'vesnom', ['Saragossa', 'Zaragoza']],
    ['villes-it', 'milan', 'vitnom', ['Mailand', 'Milano', 'Milan']],
    ['villes-uk', 'leeds', 'vukreg', ['Yorkshire and the Humber', 'Yorkshire & the Humber', 'Yorkshire']],
    ['os', 'femur', 'osnom', ['Oberschenkelknochen', 'Femur', 'der Oberschenkelknochen']],
    ['os', 'cubitus', 'osdesc', ['Elle', 'Ulna']],
    ['cinema', 'sueurs-froides', 'oeuvre', ['Vertigo', 'Vertigo – Aus dem Reich der Toten']],
    ['cinema', 'les-dents-de-la-mer', 'oeuvre', ['Der weiße Hai', 'Der weisse Hai']],
    ['cinema', 'intouchables', 'oeuvre', ['Ziemlich beste Freunde', 'Intouchables']],
    ['cinema', 'stalker', 'auteur', ['Andrei Tarkowski', 'Tarkowski', 'Tarkovski']],
    ['cinema', 'barton-fink', 'auteur', ['Joel und Ethan Coen', 'Coen', 'Coen-Brüder', 'die Coen-Brüder']],
    ['cinema', 'bonnie-et-clyde', 'oeuvre', ['Bonnie und Clyde', 'Bonnie & Clyde']],
    ['cinema', 'titanic', 'decennie', ['1990er-Jahre', '1990er', '90er', '1990']],
    ['presidentsus', '41', 'mute', ['Bush senior', 'George H. W. Bush']],
    ['presidentsus', '43', 'mute', ['Bush junior', 'George W. Bush']],
  ] as const)('%s, %s, %s', (id, item, kind, answers) => {
    expect(answers.filter((s) => !ok(id, item, kind, s))).toEqual([]);
  });

  it('refuse les voisins de nom', () => {
    expect(ok('os', 'tibia', 'osnom', 'Wadenbein')).toBe(false);
    expect(ok('os', 'carpes', 'osnom', 'Fußwurzelknochen')).toBe(false);
    expect(ok('drapeaux', 'dm', 'flag2name', 'Dominikanische Republik')).toBe(false);
    expect(ok('drapeaux', 'cg', 'flag2name', 'Demokratische Republik Kongo')).toBe(false);
    expect(ok('drapeaux', 'ie', 'flag2name', 'Island')).toBe(false);
    expect(ok('drapeaux', 'is', 'flag2name', 'Irland')).toBe(false);
    expect(ok('cinema', 'james-bond-007-contre-dr-no', 'oeuvre', 'James Bond')).toBe(false);
  });

  it('affiche les noms d’usage, avec leur majuscule', () => {
    const right = (id: string, itemId: string, kindId: string) => rightAnswer(themes.get(id), { itemId, kindId });
    expect(right('drapeaux', 'ci', 'flag2name')).toBe('Elfenbeinküste');
    expect(right('fleuvesus', 'ohio', 'fudest')).toBe('Mississippi');
    const money = themes.get('culture').items.map((it) => right('culture', it.id, 'monnaie'));
    expect(money.filter((s) => !/^\p{Lu}/u.test(s))).toEqual([]);
  });

  it('n’affiche aucun titre de film qui nomme son réalisateur ou ses acteurs', () => {
    const right = (itemId: string) => rightAnswer(themes.get('cinema'), { itemId, kindId: 'oeuvre' });
    expect(['jour-de-fete', 'playtime', 'la-soupe-au-canard'].map(right)).toEqual(['Jour de fête', 'Playtime', 'Duck Soup']);
    expect(ok('cinema', 'playtime', 'oeuvre', 'Tatis herrliche Zeiten')).toBe(true);
  });

  it('décline l’article devant l’embouchure', () => {
    const f = ficheOf(themes.get('fleuvesus'), 'ohio');
    expect(f.kind === 'riv' && de.ui.fiche.flowsInto(f.title, f.dest, f.note)).toEqual(['Der ', { strong: 'Ohio' }, ' mündet in den ', { strong: 'Mississippi' }, '.']);
  });

  it('n’affiche aucun nom court français sur la frise des présidents', () => {
    const theme = themes.get('presidentsus');
    if (theme.typology !== 'chronology-timeline') throw new Error('typologie inattendue');
    const labels = theme.items.map((it) => theme.barLabel(it));
    expect(labels.filter((s) => /père|fils|mandat\b/.test(s))).toEqual([]);
    expect(labels).toEqual(expect.arrayContaining(['Bush senior', 'Bush junior']));
  });
});
