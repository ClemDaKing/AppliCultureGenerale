// Les règles Firestore (firebase/firestore.rules) contiennent la liste des classements et les limites du moteur.
// Ce test vérifie qu'elles sont à jour ; `npm run rules` les régénère.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { registry } from '../registry';
import { allBoards } from './formats';
import { CLOCK_TOLERANCE_MS, MIN_MS_PER_QUESTION, MIN_START_INTERVAL_MS } from './leaderboard';

const FILE = join(process.cwd(), 'firebase', 'firestore.rules');
const BEGIN = '// --- Début de la partie générée : ne pas modifier à la main (npm run rules). ---';
const END = '// --- Fin de la partie générée. ---';
/** Marge pour les classements retirés du jeu, qui restent dans la liste `boards` des profils. */
const RETIRED_BOARDS_MARGIN = 100;

function generated(): string {
  const boards = allBoards(registry.list()).map((b) => `${b.id}:${b.n}`);
  const lines: string[] = [];
  for (let i = 0; i < boards.length; i += 8) lines.push(`        + '${boards.slice(i, i + 8).join('|')}|'`);
  return [
    BEGIN,
    `    function minMsPerQuestion() { return ${MIN_MS_PER_QUESTION}; }`,
    `    function minStartIntervalS() { return ${MIN_START_INTERVAL_MS / 1000}; }`,
    `    function clockToleranceMs() { return ${CLOCK_TOLERANCE_MS}; }`,
    '    // Classements « identifiant:nombre de questions », séparés par « | ».',
    '    function boardTable() {',
    "      return '|'",
    ...lines,
    '        ;',
    '    }',
    END,
  ].join('\n');
}

function withGenerated(rules: string): string {
  const a = rules.indexOf(BEGIN);
  const b = rules.indexOf(END);
  if (a < 0 || b < a) throw new Error('Repères de la partie générée introuvables dans firestore.rules');
  return rules.slice(0, a) + generated() + rules.slice(b + END.length);
}

describe('règles Firestore', () => {
  const rules = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');
  const expected = withGenerated(rules);

  it('sont à jour avec le registre et les limites (sinon : npm run rules)', () => {
    if (import.meta.env.MODE === 'rules' && rules !== expected) writeFileSync(FILE, expected);
    else expect(rules).toBe(expected);
  });

  it('les identifiants de classement sont sûrs dans une chaîne des règles', () => {
    for (const b of allBoards(registry.list())) expect(b.id).toMatch(/^[a-z0-9~]{1,40}$/);
  });

  it('un profil peut lister tous les classements, même retirés', () => {
    const limit = Number(/d\.boards\.size\(\) <= (\d+)/.exec(rules)?.[1]);
    expect(limit).toBeGreaterThanOrEqual(allBoards(registry.list()).length + RETIRED_BOARDS_MARGIN);
  });
});
