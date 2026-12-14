// Construction du service worker au build (appelé par vite.config.ts, testé par Vitest).
// Rien ici n'est embarqué dans l'appli.

export const SW_FILE = 'sw.js';

/** Fichiers du build à garder hors ligne : tout, sauf le service worker lui-même et les cartes de source. */
export function precacheList(files: readonly string[]): string[] {
  const list = files
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => f !== SW_FILE && !f.endsWith('.map'))
    .sort();
  // La page d'accueil est demandée par son dossier (« ./ »), pas seulement par « index.html ».
  return list.includes('index.html') ? ['./', ...list] : list;
}

/** Complète le modèle du service worker avec la version et la liste des fichiers. */
export function serviceWorkerSource(template: string, files: readonly string[], version: string): string {
  const once = (mark: string) => template.split(mark).length === 2;
  if (!once('__VERSION__') || !once('__PRECACHE__')) {
    throw new Error('Modèle de service worker : chaque emplacement doit apparaître une seule fois');
  }
  return template.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precacheList(files)));
}
