// Réponses tapées en italien : articles, accents, noms d'usage, noms officiels et noms français.
import { describe, expect, it } from 'vitest';
import { evaluateTyped, ficheOf, rightAnswer } from '../../question';
import { createRegistry } from '../../registry';
import { it as ita } from '.';

const themes = createRegistry(ita);
const ok = (id: string, itemId: string, kindId: string, s: string) => evaluateTyped(themes.get(id), { itemId, kindId }, s)?.ok;
const right = (id: string, itemId: string, kindId: string) => rightAnswer(themes.get(id), { itemId, kindId });

describe('réponses attendues en italien', () => {
  it.each([
    ['tableau', '26', 'mute', ['Ferro', 'il ferro', 'Fer']],
    ['tableau', '8', 'mute', ['Ossigeno', "l'ossigeno", 'l’ossigeno']],
    ['tableau', '16', 'mute', ['Zolfo', 'lo zolfo']],
    ['tableau', '28', 'mute', ['Nichel', 'Nickel']],
    ['tableau', '74', 'mute', ['Tungsteno', 'Wolframio']],
    ['culture', 'us', 'capitale', ['Washington, D.C.', 'Washington DC', 'Washington']],
    ['culture', 'cn', 'capitale', ['Pechino', 'Pékin']],
    ['culture', 'ua', 'capitale', ['Kiev', 'Kyiv']],
    ['culture', 'eg', 'capitale', ['Il Cairo', 'Cairo']],
    ['culture', 'cu', 'capitale', ["L'Avana", 'Avana']],
    ['culture', 'kw', 'capitale', ['Kuwait City', 'Città del Kuwait']],
    ['culture', 'bj', 'monnaie', ['franco CFA', 'franc CFA']],
    ['culture', 'gb', 'monnaie', ['sterlina', 'sterlina britannica', 'lira sterlina']],
    ['culture', 'us', 'monnaie', ['dollaro statunitense', 'dollaro americano']],
    ['culture', 'il', 'monnaie', ['siclo', 'nuovo siclo', 'shekel']],
    ['culture', 'pa', 'monnaie', ['balboa', 'dollaro statunitense']],
    ['culture', 'lk', 'monnaie', ['rupia dello Sri Lanka', 'rupia di Sri Lanka', 'rupia singalese']],
    ['culture', 'hu', 'monnaie', ['fiorino ungherese', 'forint']],
    ['drapeaux', 'us', 'flag2name', ['Stati Uniti', 'gli Stati Uniti', 'USA', "Stati Uniti d'America"]],
    ['drapeaux', 'gb', 'flag2name', ['Regno Unito', 'il Regno Unito', 'Gran Bretagna']],
    ['drapeaux', 'nl', 'flag2name', ['Paesi Bassi', 'i Paesi Bassi', 'Olanda']],
    ['drapeaux', 'ci', 'flag2name', ["Costa d'Avorio", 'Côte d’Ivoire']],
    ['drapeaux', 'pe', 'flag2name', ['Perù', "Peru'"]],
    ['drapeaux', 'ba', 'flag2name', ['Bosnia ed Erzegovina', 'Bosnia-Erzegovina']],
    ['drapeaux', 'cz', 'flag2name', ['Repubblica Ceca', 'Cechia']],
    ['drapeaux', 'mm', 'flag2name', ['Myanmar', 'Birmania']],
    ['drapeaux', 'tt', 'flag2name', ['Trinidad e Tobago', 'Trinidad & Tobago']],
    ['etats', 'CA', 'etcode', ['California', 'la California', 'Californie']],
    ['etats', 'NC', 'etnom', ['Carolina del Nord', 'Caroline du Nord']],
    ['etats', 'AZ', 'etnom', ['Arizona', "l'Arizona"]],
    ['etats', 'NM', 'etnom', ['Nuovo Messico', 'New Mexico']],
    ['fleuvesus', 'ohio', 'fudest', ['Mississippi', 'il Mississippi']],
    ['fleuvesus', 'mississippi', 'fudest', ['golfo del Messico', 'il golfo del Messico', 'golfe du Mexique']],
    ['fleuvesus', 'columbia', 'fudest', ['Pacifico', "l'oceano Pacifico", 'oceano Pacifico']],
    ['villes-de', 'munich', 'vdenom', ['Monaco di Baviera', 'Monaco']],
    ['villes-de', 'cologne', 'vdereg', ['Renania Settentrionale-Vestfalia', 'Nord Reno-Westfalia']],
    ['villes-fr', 'nice', 'vfrnom', ['Nizza', 'Nice']],
    ['villes-es', 'saragosse', 'vesnom', ['Saragozza', 'Saragosse']],
    ['villes-it', 'l-aquila', 'vitnom', ["L'Aquila", 'Aquila']],
    ['villes-it', 'trente', 'vitreg', ['Trentino-Alto Adige', 'Trentino Alto Adige']],
    ['villes-uk', 'leeds', 'vukreg', ['Yorkshire e Humber', 'Yorkshire & Humber', 'Yorkshire']],
    ['os', 'femur', 'osnom', ['Femore', 'il femore', 'Fémur']],
    ['os', 'omoplate', 'osdesc', ['Scapola', 'la scapola']],
    ['os', 'perone', 'osnom', ['Perone', 'Fibula']],
    ['cinema', 'sueurs-froides', 'oeuvre', ['La donna che visse due volte', 'Vertigo']],
    ['cinema', 'les-dents-de-la-mer', 'oeuvre', ['Lo squalo', 'squalo']],
    ['cinema', 'intouchables', 'oeuvre', ['Quasi amici', 'Intouchables']],
    ['cinema', 'huit-et-demi', 'oeuvre', ['Otto e mezzo', '8 1/2']],
    ['cinema', 'rebecca', 'oeuvre', ['Rebecca', 'Rebecca - La prima moglie']],
    ['cinema', 'stalker', 'auteur', ['Andrej Tarkovskij', 'Tarkovskij', 'Tarkovski']],
    ['cinema', 'barton-fink', 'auteur', ['Joel e Ethan Coen', 'Coen', 'fratelli Coen', 'i fratelli Coen']],
    ['cinema', 'titanic', 'decennie', ['Anni 1990', 'anni novanta', 'anni 90', "anni '90", '90', '1990']],
    ['presidentsus', '41', 'mute', ['Bush padre', 'George H. W. Bush']],
    ['presidentsus', '43', 'mute', ['Bush figlio', 'George W. Bush']],
  ] as const)('%s, %s, %s', (id, item, kind, answers) => {
    expect(answers.filter((s) => !ok(id, item, kind, s))).toEqual([]);
  });

  it('refuse les voisins de nom', () => {
    expect(ok('os', 'tibia', 'osnom', 'Perone')).toBe(false);
    expect(ok('os', 'carpes', 'osnom', 'Ossa del tarso')).toBe(false);
    expect(ok('drapeaux', 'dm', 'flag2name', 'Repubblica Dominicana')).toBe(false);
    expect(ok('drapeaux', 'cg', 'flag2name', 'Repubblica Democratica del Congo')).toBe(false);
    expect(ok('drapeaux', 'ie', 'flag2name', 'Islanda')).toBe(false);
    expect(ok('drapeaux', 'is', 'flag2name', 'Irlanda')).toBe(false);
    expect(ok('drapeaux', 'ne', 'flag2name', 'Nigeria')).toBe(false);
  });

  it('affiche les noms d’usage, avec l’article des embouchures', () => {
    expect(right('drapeaux', 'ci', 'flag2name')).toBe("Costa d'Avorio");
    expect(right('drapeaux', 'cz', 'flag2name')).toBe('Repubblica Ceca');
    expect(right('fleuvesus', 'ohio', 'fudest')).toBe('il Mississippi');
  });

  it('n’affiche aucun titre de film qui nomme ses acteurs', () => {
    expect(right('cinema', 'la-soupe-au-canard', 'oeuvre')).toBe('Duck Soup');
    expect(ok('cinema', 'la-soupe-au-canard', 'oeuvre', 'La guerra lampo dei Fratelli Marx')).toBe(true);
  });

  it('contracte la préposition devant l’embouchure', () => {
    const into = (id: string) => {
      const f = ficheOf(themes.get('fleuvesus'), id);
      return f.kind === 'riv' && ita.ui.fiche.flowsInto(f.title, f.dest, '').map((x) => (typeof x === 'string' ? x : 'strong' in x ? x.strong : '')).join('');
    };
    expect(into('missouri')).toBe('Il Missouri sfocia nel Mississippi.');
    expect(into('potomac')).toBe("Il Potomac sfocia nell'oceano Atlantico.");
    expect(into('snake')).toBe('Lo Snake sfocia nel Columbia.');
    expect(into('wabash')).toBe("Il Wabash sfocia nell'Ohio.");
  });

  it('n’affiche aucun nom court français sur la frise des présidents', () => {
    const theme = themes.get('presidentsus');
    if (theme.typology !== 'chronology-timeline') throw new Error('typologie inattendue');
    const labels = theme.items.map((x) => theme.barLabel(x));
    expect(labels.filter((s) => /père|fils|mandat\b/.test(s))).toEqual([]);
    expect(labels).toEqual(expect.arrayContaining(['Bush padre', 'Bush figlio']));
  });
});
