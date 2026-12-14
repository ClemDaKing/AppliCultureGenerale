import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { serviceWorkerSource, SW_FILE } from './src/pwa/precache.ts';

/** Écrit dist/sw.js après le build : la liste de tous les fichiers produits, et une version qui change avec leur contenu (et celui du modèle). */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'ecolier-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    writeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => relative(outDir, join(e.parentPath, e.name)));
      const template = readFileSync('src/pwa/sw.js', 'utf8');
      const hash = createHash('sha256').update(template);
      for (const f of [...files].sort()) hash.update(f).update(readFileSync(join(outDir, f)));
      writeFileSync(join(outDir, SW_FILE), serviceWorkerSource(template, files, hash.digest('hex').slice(0, 12)));
    },
  };
}

// Vitest tourne en environnement « node » : core/ ne doit pas dépendre du DOM.
// En build (et en preview du build), le site est servi par GitHub Pages dans le sous-dossier du dépôt.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/AppliCultureGenerale/' : '/',
  plugins: [react(), serviceWorker()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}));
