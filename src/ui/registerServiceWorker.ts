// Enregistre le service worker (hors ligne, installation) : seulement dans le site publié, pas en développement.
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error: unknown) => {
      console.warn('Service worker non enregistré : l\'appli ne sera pas disponible hors ligne.', error);
    });
  });
}
