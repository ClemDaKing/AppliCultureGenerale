// Service worker de Table d'écolier : l'appli se joue hors ligne une fois installée ou visitée.
// Modèle complété au build par vite.config.ts (voir src/pwa/precache.ts) : la version et la liste des fichiers y sont inscrites.
// Stratégie :
// - les fichiers du build (code, cartes, drapeaux, icônes) sont mis en cache à l'installation ;
// - la page elle-même passe d'abord par le réseau (pour recevoir les mises à jour), puis par le cache hors ligne ;
// - les polices Google sont gardées en cache et rafraîchies en arrière-plan.
// Une nouvelle version s'installe en arrière-plan et prend la main quand l'appli a été fermée.

const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const CACHE = `ecolier-${VERSION}`;
const FONTS = 'ecolier-polices';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const PAGE = new URL('./', self.registration.scope).href;
// Un serveur peut répondre « Vary: Origin » : un import de module (qui envoie Origin) ne retrouverait pas
// le fichier mis en cache à l'installation (sans Origin). Les fichiers du build ne dépendent pas de l'origine.
const MATCH = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ecolier-') && k !== CACHE && k !== FONTS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (FONT_HOSTS.includes(url.hostname)) event.respondWith(fonts(request));
  else if (url.origin !== self.location.origin) return;
  else if (request.mode === 'navigate') event.respondWith(page(request));
  else event.respondWith(asset(request));
});

/** Page : réseau d'abord ; hors ligne, la page en cache. */
async function page(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const cached = (await caches.match(request, MATCH)) ?? (await caches.match(PAGE, MATCH));
    if (cached) return cached;
    throw error;
  }
}

/** Fichier du build : cache d'abord (noms avec empreinte, donc immuables) ; sinon réseau, mis en cache. */
async function asset(request) {
  const cached = await caches.match(request, MATCH);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

/** Polices : la copie en cache tout de suite, rafraîchie en arrière-plan. */
async function fonts(request) {
  const cache = await caches.open(FONTS);
  const cached = await cache.match(request, MATCH);
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached ?? refresh;
}
