// Hook Stop : lance tsc puis vitest quand Claude termine, seulement si le code a changé depuis le dernier contrôle réussi.
// Code de sortie 2 : Claude reçoit l'erreur et doit la corriger. Code 0 : il peut s'arrêter.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
const cacheDir = join(root, 'node_modules', '.cache');
const cacheFile = join(cacheDir, 'claude-verifier.json');

function hashOf(paths) {
  const hash = createHash('sha256');
  const visit = (path) => {
    if (!existsSync(path)) return;
    if (statSync(path).isDirectory()) {
      for (const name of readdirSync(path).sort()) visit(join(path, name));
    } else {
      hash.update(path).update(readFileSync(path));
    }
  };
  for (const path of paths) visit(join(root, path));
  return hash.digest('hex');
}

function readJson(read) {
  try {
    return JSON.parse(read());
  } catch {
    return {};
  }
}

if (!existsSync(join(root, 'node_modules', 'vitest'))) process.exit(0); // dépendances non installées

const input = readJson(() => readFileSync(0, 'utf8'));
const cache = readJson(() => readFileSync(cacheFile, 'utf8'));
const config = readdirSync(root).filter((name) => /^(package(-lock)?|tsconfig.*)\.json$|^vite.*\.ts$|^index\.html$/.test(name));
const current = hashOf(['src', 'public', 'firebase', 'legacy', ...config]);
const save = (state) => {
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(state));
};

if (cache.ok === current) process.exit(0); // rien de nouveau depuis le dernier contrôle réussi
if (input.stop_hook_active && cache.failed === current) process.exit(0); // aucune correction tentée : ne pas tourner en boucle

const steps = [
  ['tsc --noEmit', ['node_modules/typescript/bin/tsc', '--noEmit']],
  ['vitest run', ['node_modules/vitest/vitest.mjs', 'run']],
];
for (const [name, args] of steps) {
  const run = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' }, maxBuffer: 64 * 1024 * 1024 });
  if (run.status !== 0) {
    save({ failed: current });
    const output = `${run.stdout ?? ''}${run.stderr ?? ''}${run.error ?? ''}`.trim().split('\n').slice(-60).join('\n');
    console.error(`Échec de « ${name} ». Corrige la cause sans affaiblir les tests. S'il faut une décision de l'utilisateur, explique le blocage.\n\n${output}`);
    process.exit(2);
  }
}
save({ ok: current });
