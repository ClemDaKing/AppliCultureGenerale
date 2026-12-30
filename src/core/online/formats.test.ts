import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS } from '../options';
import { modePool } from '../queue';
import { registry } from '../registry';
import type { GameOptions } from '../types';
import { engine } from '../i18n/fr/engine';
import { BOARD_SEPARATOR, allBoards, boardId, boardLabel, boardsOf, formatLabel, formatsOf, preferredBoard, rankingOf, styleMatters } from './formats';

function found(modeId: string) {
  const f = registry.findMode(modeId);
  if (!f) throw new Error(modeId);
  return f;
}

describe('formatsOf', () => {
  it('propose 10, 20 et toutes pour un grand mode', () => {
    expect(formatsOf(96)).toEqual([{ format: '10', n: 10 }, { format: '20', n: 20 }, { format: 'all', n: 96 }]);
  });
  it('ne garde que les formats plus courts que la partie complète', () => {
    expect(formatsOf(20)).toEqual([{ format: '10', n: 10 }, { format: 'all', n: 20 }]);
    expect(formatsOf(10)).toEqual([{ format: 'all', n: 10 }]);
    expect(formatsOf(8)).toEqual([{ format: 'all', n: 8 }]);
    expect(formatsOf(0)).toEqual([]);
  });
});

describe('classements', () => {
  it('la carte des départements : sans style, sans outre-mer', () => {
    const { theme, mode } = found('carte');
    expect(styleMatters(theme, mode)).toBe(false);
    expect(boardsOf(theme, mode).map((b) => [b.id, b.n])).toEqual([['carte~10', 10], ['carte~20', 20], ['carte~all', 96]]);
  });

  it('un mode à saisie a un classement QCM et un classement saisie par format', () => {
    const { theme, mode } = found('num2nom');
    expect(boardsOf(theme, mode).map((b) => b.id)).toEqual([
      'num2nom~10~qcm', 'num2nom~10~type', 'num2nom~20~qcm', 'num2nom~20~type', 'num2nom~all~qcm', 'num2nom~all~type',
    ]);
    expect(boardsOf(theme, mode).at(-1)?.n).toBe(101);
  });

  it('le tableau périodique se classe sur les 20 premiers éléments (réglage par défaut)', () => {
    const { theme, mode } = found('tcase');
    expect(boardsOf(theme, mode).map((b) => [b.id, b.n])).toEqual([['tcase~10', 10], ['tcase~all', 20]]);
  });

  it('identifiants uniques, sans séparateur dans les modes, parties non vides', () => {
    const boards = allBoards(registry.list());
    expect(new Set(boards.map((b) => b.id)).size).toBe(boards.length);
    for (const b of boards) {
      expect(b.modeId.includes(BOARD_SEPARATOR)).toBe(false);
      expect(b.n).toBeGreaterThan(0);
    }
    for (const t of registry.list()) for (const m of t.modes) expect(boardsOf(t, m).length).toBeGreaterThan(0);
  });

  it('la partie complète correspond au réservoir du mode avec les réglages par défaut', () => {
    for (const t of registry.list()) {
      for (const m of t.modes) {
        const all = boardsOf(t, m).filter((b) => b.format === 'all');
        for (const b of all) expect(b.n).toBe(modePool(t, m, DEFAULT_OPTIONS).length);
      }
    }
  });

  it('boardId', () => {
    expect(boardId('carte', '10', null)).toBe('carte~10');
    expect(boardId('nom2pref', 'all', 'type')).toBe('nom2pref~all~type');
  });

  it('formatLabel', () => {
    const { theme, mode } = found('carte');
    expect(boardsOf(theme, mode).map((b) => formatLabel(b))).toEqual(['10 questions', '20 questions', 'Toutes (96)']);
    expect(boardLabel(boardsOf(theme, mode)[0]!)).toBe('10 questions');
    const typed = boardsOf(found('num2nom').theme, found('num2nom').mode);
    expect(typed.slice(0, 2).map((b) => boardLabel(b))).toEqual(['10 questions · 4 choix', '10 questions · réponse tapée']);
  });
});

describe('rankingOf', () => {
  const opts: GameOptions = { ...DEFAULT_OPTIONS, style: 'type' };

  it('classe une partie aux réglages par défaut', () => {
    const { theme, mode } = found('nom2pref');
    const r = rankingOf(theme, mode, opts, 20, false);
    expect(r.ranked && r.board.id).toBe('nom2pref~20~type');
  });

  it('ignore le style quand il ne compte pas', () => {
    const { theme, mode } = found('carte');
    const r = rankingOf(theme, mode, { ...opts, count: 'all' }, 96, false);
    expect(r.ranked && r.board.id).toBe('carte~all');
  });

  it('refuse rejouer ses erreurs, un réglage modifié, un nombre de questions inattendu', () => {
    const { theme, mode } = found('nom2pref');
    expect(rankingOf(theme, mode, opts, 10, true)).toEqual({ ranked: false, reason: 'replay' });
    expect(rankingOf(theme, mode, { ...opts, dom: false }, 10, false)).toEqual({ ranked: false, reason: 'settings' });
    expect(rankingOf(theme, mode, opts, 7, false)).toEqual({ ranked: false, reason: 'count' });
  });

  it('refuse une partie reprise', () => {
    const { theme, mode } = found('nom2pref');
    expect(rankingOf(theme, mode, opts, 10, false, true)).toEqual({ ranked: false, reason: 'resumed' });
    expect(rankingOf(theme, mode, opts, 10, true, true)).toEqual({ ranked: false, reason: 'replay' });
  });

  it('ne regarde que les réglages affichés par le thème', () => {
    const { theme, mode } = found('nom2pref');
    expect(rankingOf(theme, mode, { ...opts, continent: 'Europe', elements: 'all' }, 10, false).ranked).toBe(true);
  });

  it('un thème sans réglage de nombre (8 présidents) se classe sur la partie complète', () => {
    const theme = registry.get('presidents');
    const mode = theme.modes[0];
    if (!mode) throw new Error('mode');
    const n = modePool(theme, mode, DEFAULT_OPTIONS).length;
    const r = rankingOf(theme, mode, { ...opts, count: 20 }, n, false);
    expect(r.ranked && r.board.format).toBe('all');
  });

  it('explique chaque raison', () => {
    for (const r of ['review', 'replay', 'resumed', 'settings', 'count'] as const) expect(engine.unranked[r].trim()).not.toBe('');
  });
});

describe('preferredBoard', () => {
  const dep = registry.get('dep');
  const nom = dep.modes.find((m) => styleMatters(dep, m))!;
  it('suit le nombre de questions et la façon de répondre choisis', () => {
    expect(preferredBoard(dep, nom, { ...DEFAULT_OPTIONS, count: 20, style: 'type' })?.id).toBe(boardId(nom.id, '20', 'type'));
    expect(preferredBoard(dep, nom, DEFAULT_OPTIONS)?.id).toBe(boardId(nom.id, '10', 'qcm'));
  });
  it('se rabat sur la partie complète quand le format n’existe pas', () => {
    const pres = registry.get('presidents');
    const mode = pres.modes.find((m) => styleMatters(pres, m))!;
    expect(preferredBoard(pres, mode, DEFAULT_OPTIONS)?.format).toBe('all');
  });
});
