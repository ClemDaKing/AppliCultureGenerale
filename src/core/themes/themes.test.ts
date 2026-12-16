import { describe, expect, it } from 'vitest';
import { canon } from '../normalize';
import type { GameOptions } from '../types';
import { DEPS, departements } from './departements';
import { destLabel, RIVS, rivieres, rivPool } from './rivieres';

const OPTS: GameOptions = { count: 'all', style: 'qcm', dom: true, grands: false, continent: 'all', elements: 'all', films: 'all' };
const riv = (key: string) => {
  const r = RIVS.find((x) => x.key === key);
  if (!r) throw new Error(key);
  return r;
};

describe('départements', () => {
  it('a 101 items dont 5 d’outre-mer', () => {
    expect(DEPS).toHaveLength(101);
    expect(DEPS.filter((d) => d.dom).map((d) => d.num)).toEqual(['971', '972', '973', '974', '976']);
  });

  it('a 6 modes et 5 types de question', () => {
    expect(departements.modes.map((m) => m.id)).toEqual(['carte', 'num2nom', 'nom2num', 'nom2pref', 'pref2nom', 'melange']);
    expect(Object.keys(departements.kinds)).toEqual(['map', 'num2nom', 'nom2num', 'nom2pref', 'pref2nom']);
  });

  it('filtre l’outre-mer selon l’option', () => {
    expect(departements.pool(OPTS)).toHaveLength(101);
    expect(departements.pool({ ...OPTS, dom: false })).toHaveLength(96);
  });

  it('donne fiche, survol et recherche', () => {
    const d = DEPS.find((x) => x.num === '09');
    if (!d) throw new Error('09');
    expect(departements.fiche(d)).toEqual({ kind: 'dep', num: '09', nom: 'Ariège', pref: 'Foix', dom: false });
    expect(departements.hoverLabel(d)).toBe('09 · Ariège');
    expect(departements.review.searchKey(d)).toBe('9 ariege foix 09');
    expect(departements.review.searchKey(d)).toContain(canon('ARIÈGE'));
  });
});

describe('cours d’eau', () => {
  it('a 49 items, dont les 5 grands fleuves', () => {
    expect(RIVS).toHaveLength(49);
    expect(RIVS.filter((r) => r.big).map((r) => r.key)).toEqual(['loire', 'seine', 'rhone', 'garonne', 'rhin']);
    expect(rivPool({ ...OPTS, grands: true })).toHaveLength(5);
  });

  it('distingue fleuves et rivières (la Maine n’est pas une mer)', () => {
    expect(riv('loire').fleuve).toBe(true);
    expect(riv('cher').fleuve).toBe(false);
    expect(riv('mayenne').fleuve).toBe(false);
  });

  it('calcule la destination', () => {
    expect(destLabel(riv('loire'))).toBe("l'océan Atlantique");
    expect(destLabel(riv('saone'))).toBe('le Rhône');
    expect(destLabel(riv('sarthe'))).toBe('la Maine');
  });

  it('a 4 modes et 3 types de question', () => {
    expect(rivieres.modes.map((m) => m.id)).toEqual(['rcarte', 'rnom', 'rdest', 'rmelange']);
    expect(Object.keys(rivieres.kinds)).toEqual(['rmap', 'rname', 'rdest']);
  });

  it('propose les 4 mers comme distracteurs d’un fleuve', () => {
    const a = rivieres.kinds.rdest?.answer;
    if (a?.kind !== 'text') throw new Error('rdest');
    expect(a.pool(riv('rhin'), OPTS)).toEqual([
      "l'océan Atlantique", 'la Manche', 'la mer Méditerranée', 'la mer du Nord',
    ]);
    expect(a.alt(riv('loire'))).toEqual(['atlantique', 'ocean']);
    const p = a.pool(riv('cher'), OPTS);
    expect(p).toContain('la Loire');
    expect(p).not.toContain('la Manche');
  });

  it('donne fiche et survol', () => {
    expect(rivieres.fiche(riv('garonne'))).toEqual({
      kind: 'riv', fleuve: true, title: 'La Garonne', dest: "l'océan Atlantique",
      note: "par l'estuaire de la Gironde, avec la Dordogne",
    });
    expect(rivieres.hoverLabel(riv('ain'))).toBe("L'Ain");
    expect(rivieres.review.cells(riv('cher')).map((c) => c.text)).toEqual(['Cher', 'rivière', 'la Loire']);
  });
});

describe('textes de l’accueil', () => {
  it('restent identiques au prototype, compteurs calculés compris', () => {
    expect(departements.title).toBe('Géographie de France');
    expect(departements.intro).toBe('101 départements, leur numéro et leur préfecture. Choisissez un jeu, faites une série, puis rejouez vos erreurs jusqu\'à les connaître par cœur.');
    expect(departements.review.cardDesc).toBe('La liste des 101 départements avec la carte, pour apprendre avant de jouer.');
    expect(rivieres.intro).toBe('49 fleuves et rivières : où ils coulent et où ils se jettent. Un fleuve se jette dans la mer, une rivière se jette dans un autre cours d\'eau.');
    expect(rivieres.review.cardDesc).toBe('Les 49 cours d\'eau et où ils se jettent, avec la carte.');
  });
});
