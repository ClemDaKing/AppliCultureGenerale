// Écrans qui ont leur propre adresse (`?page=confidentialite`), pour Google Play et les liens extérieurs.
// Un paramètre, et non un chemin : GitHub Pages répondrait 404 à un chemin sans fichier.
import { HOME, type Screen } from './screens';

const PARAM = 'page';
const PAGES: ReadonlyMap<string, Screen> = new Map<string, Screen>([
  ['confidentialite', { view: 'privacy', from: 'home' }],
  ['supprimer-compte', { view: 'deletion' }],
]);

/** Écran demandé par l'adresse ; l'accueil si elle n'en nomme aucun. */
export function screenAt(search: string): Screen {
  return PAGES.get(new URLSearchParams(search).get(PARAM) ?? '') ?? HOME;
}

/** Écran demandé par l'adresse actuelle. */
export const requestedScreen = (): Screen => screenAt(window.location.search);

/** Adresse sans `?page=` quand elle ne correspond plus à l'écran ; `null` s'il n'y a rien à changer. */
export function staleAddress(href: string, view: Screen['view']): string | null {
  const url = new URL(href);
  if (!url.searchParams.has(PARAM) || (view !== 'home' && screenAt(url.search).view === view)) return null;
  url.searchParams.delete(PARAM);
  return url.href;
}
