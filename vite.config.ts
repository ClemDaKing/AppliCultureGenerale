import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Vitest tourne en environnement « node » : core/ ne doit pas dépendre du DOM.
// En build (et en preview du build), le site est servi par GitHub Pages dans le sous-dossier du dépôt.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/AppliCultureGenerale/' : '/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}));
