// Langues de l'application. Le français est la langue d'origine des données.
export const LOCALES = ['fr', 'en', 'es', 'de', 'it'] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(s: string): s is Locale {
  return LOCALES.some((l) => l === s);
}

/**
 * Première langue connue parmi des préférences (« en-GB », « pt », « de »), sinon le français.
 * `available` : langues proposées au joueur.
 */
export function resolveLocale(wanted: readonly string[], available: readonly Locale[]): Locale {
  for (const w of wanted) {
    const code = w.toLowerCase().split(/[-_]/)[0] ?? '';
    if (isLocale(code) && available.includes(code)) return code;
  }
  return 'fr';
}
