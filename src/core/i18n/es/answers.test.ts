// Réponses tapées en espagnol : usages d'Espagne et d'Amérique, orthographes de la RAE et noms français.
import { describe, expect, it } from 'vitest';
import { evaluateTyped, rightAnswer } from '../../question';
import { createRegistry } from '../../registry';
import { es } from '.';

const themes = createRegistry(es);
const ok = (id: string, itemId: string, kindId: string, s: string) => evaluateTyped(themes.get(id), { itemId, kindId }, s)?.ok;

describe('réponses attendues en espagnol', () => {
  it.each([
    ['tableau', '26', 'mute', ['Hierro', 'el hierro', 'Fer']],
    ['tableau', '74', 'mute', ['Wolframio', 'Tungsteno', 'volframio']],
    ['tableau', '30', 'mute', ['Zinc', 'Cinc']],
    ['tableau', '53', 'mute', ['Yodo']],
    ['tableau', '19', 'mute', ['Potasio']],
    ['culture', 'us', 'capitale', ['Washington D. C.', 'Washington DC', 'Washington']],
    ['culture', 'gb', 'capitale', ['Londres']],
    ['culture', 'ad', 'capitale', ['Andorra la Vieja', 'Andorra la Vella']],
    ['culture', 'mt', 'capitale', ['La Valeta', 'La Valletta', 'Valletta']],
    ['culture', 'ss', 'capitale', ['Yuba', 'Juba']],
    ['culture', 'cv', 'monnaie', ['escudo caboverdiano']],
    ['culture', 'cn', 'capitale', ['Pekín', 'Beijing']],
    ['culture', 'ua', 'capitale', ['Kiev', 'Kyiv']],
    ['culture', 'bj', 'monnaie', ['franco CFA', 'franc CFA']],
    ['culture', 'gb', 'monnaie', ['libra esterlina']],
    ['culture', 'pa', 'monnaie', ['balboa', 'dólar estadounidense', 'dólar americano']],
    ['culture', 'us', 'monnaie', ['dólar estadounidense', 'dólar americano']],
    ['culture', 'ae', 'continent', ['Asia', 'Asie']],
    ['drapeaux', 'us', 'flag2name', ['Estados Unidos', 'EE. UU.', 'EEUU', 'USA']],
    ['drapeaux', 'gb', 'flag2name', ['Reino Unido', 'el Reino Unido', 'Gran Bretaña']],
    ['drapeaux', 'nl', 'flag2name', ['Países Bajos', 'los Países Bajos', 'Holanda', 'Pays-Bas']],
    ['drapeaux', 'ci', 'flag2name', ['Costa de Marfil', 'Côte d’Ivoire']],
    ['drapeaux', 'tt', 'flag2name', ['Trinidad y Tobago', 'Trinidad & Tobago']],
    ['drapeaux', 'cz', 'flag2name', ['Chequia', 'República Checa']],
    ['drapeaux', 'bw', 'flag2name', ['Botsuana', 'Botswana']],
    ['drapeaux', 'sa', 'flag2name', ['Arabia Saudí', 'Arabia Saudita']],
    ['drapeaux', 'mm', 'flag2name', ['Birmania', 'Myanmar']],
    ['etats', 'HI', 'etnom', ['Hawái', 'Hawaii']],
    ['etats', 'MS', 'etnom', ['Misisipi', 'Mississippi']],
    ['etats', 'MO', 'etnom', ['Misuri', 'Missouri']],
    ['etats', 'TN', 'etnom', ['Tennessee', 'Tenesí']],
    ['etats', 'NY', 'etcode', ['Nueva York', 'New York']],
    ['etats', 'PA', 'etcap', ['Harrisburg']],
    ['fleuvesus', 'ohio', 'fudest', ['el Misisipi', 'Misisipi', 'río Misisipi', 'Mississippi']],
    ['fleuvesus', 'mississippi', 'fudest', ['golfo de México', 'el golfo de México', 'golfe du Mexique']],
    ['fleuvesus', 'rio-grande', 'funame', ['Río Grande', 'el Río Grande', 'Río Bravo']],
    ['villes-es', 'la-corogne', 'vesnom', ['La Coruña', 'A Coruña']],
    ['villes-es', 'seville', 'vesreg', ['Andalucía', 'Andalousie']],
    ['villes-de', 'cologne', 'vdenom', ['Colonia', 'Köln', 'Cologne']],
    ['villes-de', 'cologne', 'vdereg', ['Renania del Norte-Westfalia', 'Rhénanie-du-Nord-Westphalie']],
    ['villes-it', 'bari', 'vitreg', ['Apulia', 'Puglia', 'Pouilles']],
    ['villes-uk', 'leeds', 'vukreg', ['Yorkshire y Humber', 'Yorkshire']],
    ['villes-us', 'saint-louis', 'vusnom', ['San Luis', 'St. Louis', 'Saint Louis']],
    ['os', 'omoplate', 'osnom', ['Escápula', 'omóplato', 'la escápula', 'Omoplate']],
    ['os', 'carpes', 'osnom', ['Huesos del carpo', 'carpo', 'carpos', 'huesos carpianos']],
    ['os', 'cubitus', 'osdesc', ['Cúbito', 'Ulna']],
    ['cinema', 'psychose', 'oeuvre', ['Psicosis', 'Psychose']],
    ['cinema', 'fight-club', 'oeuvre', ['El club de la lucha', 'El club de la pelea', 'Fight Club']],
    ['cinema', 'la-mort-aux-trousses', 'oeuvre', ['Con la muerte en los talones', 'Intriga internacional']],
    ['cinema', 'le-sens-de-la-fete', 'oeuvre', ['C’est la vie', 'La fiesta de la vida', 'Le Sens de la fête']],
    ['cinema', 'sueurs-froides', 'oeuvre', ['Vértigo', 'De entre los muertos']],
    ['cinema', 'stalker', 'auteur', ['Andréi Tarkovski', 'Tarkovski', 'Tarkovsky']],
    ['cinema', 'barton-fink', 'auteur', ['Joel y Ethan Coen', 'Coen', 'los hermanos Coen', 'Joel et Ethan Coen']],
    ['cinema', 'bonnie-et-clyde', 'oeuvre', ['Bonnie y Clyde', 'Bonnie & Clyde', 'Bonnie and Clyde']],
    ['presidentsus', '41', 'mute', ['Bush padre', 'George H. W. Bush']],
    ['presidentsus', '43', 'mute', ['Bush hijo', 'George W. Bush']],
  ] as const)('%s, %s, %s', (id, item, kind, answers) => {
    expect(answers.filter((s) => !ok(id, item, kind, s))).toEqual([]);
  });

  it('refuse les voisins de nom', () => {
    expect(ok('os', 'tibia', 'osnom', 'Peroné')).toBe(false);
    expect(ok('os', 'carpes', 'osnom', 'Tarsos')).toBe(false);
    expect(ok('drapeaux', 'dm', 'flag2name', 'República Dominicana')).toBe(false);
    expect(ok('drapeaux', 'cg', 'flag2name', 'República Democrática del Congo')).toBe(false);
    expect(ok('drapeaux', 'kp', 'flag2name', 'Corea del Sur')).toBe(false);
    expect(ok('drapeaux', 'cn', 'flag2name', 'Chile')).toBe(false);
  });

  it('ne prend pas le nom d’un voisin pour une faute de frappe', () => {
    expect(ok('tableau', '45', 'mute', 'Rodio')).toBe(true);
    expect(ok('tableau', '45', 'mute', 'Rodioo')).toBe(true);
    expect(ok('tableau', '45', 'mute', 'Radio')).toBe(false);
    expect(ok('tableau', '69', 'mute', 'Talio')).toBe(false);
    expect(ok('villes-uk', 'manchester', 'vukreg', 'Noroeste de Inglaterra')).toBe(true);
    expect(ok('villes-uk', 'manchester', 'vukreg', 'Noreste de Inglaterra')).toBe(false);
  });

  it('n’affiche aucun nom court français sur la frise des présidents', () => {
    const theme = themes.get('presidentsus');
    if (theme.typology !== 'chronology-timeline') throw new Error('typologie inattendue');
    const labels = theme.items.map((it) => theme.barLabel(it));
    expect(labels.filter((s) => /père|fils|mandat\b/.test(s))).toEqual([]);
    expect(labels).toEqual(expect.arrayContaining(['Bush padre', 'Bush hijo']));
  });

  it('affiche les noms recommandés en espagnol', () => {
    const right = (id: string, itemId: string, kindId: string) => rightAnswer(themes.get(id), { itemId, kindId });
    expect(right('etats', 'MS', 'etnom')).toBe('Misisipi');
    expect(right('fleuvesus', 'ohio', 'fudest')).toBe('el Misisipi');
    expect(right('drapeaux', 'us', 'flag2name')).toBe('Estados Unidos');
    expect(right('cinema', 'barton-fink', 'auteur')).toBe('Joel y Ethan Coen');
  });
});
