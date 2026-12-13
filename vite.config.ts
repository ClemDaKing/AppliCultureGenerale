import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Vitest tourne en environnement « node » : core/ ne doit pas dépendre du DOM.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
