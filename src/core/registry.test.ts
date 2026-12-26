import { describe, expect, it } from 'vitest';
import { assertNever } from './assertNever';
import { registry, ThemeRegistry } from './registry';
import { departements } from './themes/departements';
import { rivieres } from './themes/rivieres';
import type { Theme } from './types';

describe('ThemeRegistry', () => {
  it('enregistre et retrouve les thèmes dans l’ordre', () => {
    const r = new ThemeRegistry().register(departements).register(rivieres);
    expect(r.list().map((t) => t.id)).toEqual(['dep', 'riv']);
    expect(r.get('riv')).toBe(rivieres);
    expect(r.has('dep')).toBe(true);
    expect(r.has('x')).toBe(false);
  });

  it('refuse un thème en double', () => {
    const r = new ThemeRegistry().register(departements);
    expect(() => r.register(departements)).toThrow(/déjà/);
  });

  it('refuse un identifiant de mode déjà pris par un autre thème', () => {
    const r = new ThemeRegistry().register(departements);
    const copy: Theme = { ...rivieres, id: 'riv2', modes: [{ id: 'carte', title: 'X', kinds: ['rmap'] }] };
    expect(() => r.register(copy)).toThrow(/Mode déjà/);
  });

  it('refuse un mode qui cite un type de question inconnu', () => {
    const bad: Theme = { ...rivieres, modes: [{ id: 'zz', title: 'X', kinds: ['nope'] }] };
    expect(() => new ThemeRegistry().register(bad)).toThrow(/inconnu/);
  });

  it('lève une erreur pour un thème inconnu', () => {
    expect(() => new ThemeRegistry().get('x')).toThrow();
  });

  it('retrouve un mode et son thème', () => {
    expect(registry.findMode('rdest')?.theme.id).toBe('riv');
    expect(registry.findMode('carte')?.mode.title).toBe('Carte');
    expect(registry.findMode('inconnu')).toBeUndefined();
  });
});

describe('registre de l’application', () => {
  it('contient les 10 modes du prototype, puis ceux des nouveaux thèmes', () => {
    const modes = registry.list().flatMap((t) => t.modes.map((m) => m.id));
    expect(modes).toEqual([
      'carte', 'num2nom', 'nom2num', 'nom2pref', 'pref2nom', 'melange',
      'rcarte', 'rnom', 'rdest', 'rmelange',
      'etcarte', 'etnom', 'etcapitale', 'etville', 'etcode', 'etmelange',
      'fucarte', 'funom', 'fudest', 'fumelange',
      'vfrcarte', 'vfrnom', 'vfrregion', 'vfrmelange',
      'vescarte', 'vesnom', 'vesregion', 'vesmelange',
      'vdecarte', 'vdenom', 'vderegion', 'vdemelange',
      'vitcarte', 'vitnom', 'vitregion', 'vitmelange',
      'vukcarte', 'vuknom', 'vukregion', 'vukmelange',
      'vuscarte', 'vusnom', 'vusregion', 'vusmelange',
      'drapeau', 'pays2drapeau', 'drapmelange',
      'tcase', 'tmuet', 'tsym2nom', 'tnom2sym', 'tz2nom', 'tmelange',
      'oscarte', 'osnom', 'osdesc', 'osmelange',
      'pfrise', 'pmuette', 'pannee', 'pdebut', 'psucc', 'pmelange',
      'usfrise', 'usmuette', 'usannee', 'usdebut', 'ussucc', 'usmelange',
      'chfrise', 'chmuette', 'channee', 'chdebut', 'chsucc', 'chmelange',
      'roifrise', 'roimuette', 'roiannee', 'roidebut', 'roisucc', 'roimelange',
      'instmelange',
      'cgcapitale', 'cgpays', 'cgmonnaie', 'cgcontinent', 'cgmelange',
      'filmauteur', 'filmannee', 'filmdecennie', 'filmoeuvre', 'filmacteur', 'filmmelange',
      'chantauteur', 'chantannee', 'chantdecennie', 'chantoeuvre', 'chantpays', 'chantmelange',
    ]);
  });

  it('a une typologie connue pour chaque thème', () => {
    const describe = (t: Theme): string => {
      switch (t.typology) {
        case 'geo-map': return t.layer.kind;
        case 'visual-ident': return 'visuel';
        case 'structured-matrix': return 'grille';
        case 'chronology-timeline': return 'frise';
        case 'attribute-quiz': return 'attributs';
        default: return assertNever(t);
      }
    };
    expect(registry.list().map(describe)).toEqual(['area', 'line', 'area', 'line', 'point', 'point', 'point', 'point', 'point', 'point', 'visuel', 'grille', 'area', 'frise', 'frise', 'frise', 'frise', 'attributs', 'attributs', 'attributs', 'attributs']);
  });
});

describe('assertNever', () => {
  it('lève une erreur si on l’atteint', () => {
    expect(() => assertNever('x' as never)).toThrow(/non géré/);
  });

  it('regroupe les thèmes par catégorie, dans l’ordre d’affichage', () => {
    expect(registry.categories().map((c) => [c.label, c.themes.map((t) => t.id)])).toEqual([
      ['Géographie', ['dep', 'riv', 'etats', 'fleuvesus', 'villes-fr', 'villes-es', 'villes-de', 'villes-it', 'villes-uk', 'villes-us', 'drapeaux']],
      ['Histoire', ['presidents', 'presidentsus', 'chanceliers', 'rois']],
      ['Institutions', ['institutions']],
      ['Sciences', ['tableau', 'os']],
      ['Culture', ['culture', 'cinema', 'chanson']],
    ]);
  });
});
