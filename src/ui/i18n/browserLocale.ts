// Langue choisie : lue dans l'adresse (`?lang=en`), sur l'appareil, puis dans les réglages du navigateur.
import { initialLocale } from '../../core/i18n/load';
import type { Locale } from '../../core/i18n/locale';

const KEY = 'ecolier:langue';
const PARAM = 'lang';

function stored(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function browserLocale(): Locale {
  return initialLocale({ forced: new URLSearchParams(location.search).get(PARAM), stored: stored(), browser: navigator.languages });
}

/** Mémorise le choix du joueur, et retire `?lang=` de l'adresse : il l'emporterait au prochain chargement. */
export function rememberLocale(locale: Locale): void {
  try {
    localStorage.setItem(KEY, locale);
  } catch {
    // Stockage indisponible : la langue ne vaut que pour cette visite.
  }
  const url = new URL(location.href);
  if (!url.searchParams.has(PARAM)) return;
  url.searchParams.delete(PARAM);
  history.replaceState(history.state, '', url);
}
