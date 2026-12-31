// Langues disponibles, chargées à la demande.
import { isLocale, LOCALES, resolveLocale, type Locale } from './locale';
import { FR, type LocalePack } from './pack';

/** Langues qui ont un contenu, même incomplet. Chacune s'ajoute ici avec un `import()`. */
const LOADERS: Readonly<Partial<Record<Locale, () => Promise<LocalePack>>>> = {
  fr: () => Promise.resolve(FR),
  en: () => import('./en').then((m) => m.en),
  es: () => import('./es').then((m) => m.es),
  de: () => import('./de').then((m) => m.de),
  it: () => import('./it').then((m) => m.it),
};

const READY: readonly Locale[] = LOCALES.filter((l) => l in LOADERS);
/** Langues proposées aux joueurs : complètes et contrôlées. Les autres ne s'ouvrent que par `?lang=`. */
export const OFFERED: readonly Locale[] = ['fr', 'en', 'es', 'de', 'it'];

/** Langue demandée, ou français si elle n'a pas encore de contenu. */
export function loadPack(locale: Locale): Promise<LocalePack> {
  return LOADERS[locale]?.() ?? Promise.resolve(FR);
}

export interface LocaleHints {
  /** Valeur de `?lang=` : seule façon d'ouvrir une langue pas encore proposée. */
  readonly forced: string | null;
  /** Choix mémorisé du joueur. */
  readonly stored: string | null;
  /** Langues du navigateur, par préférence. */
  readonly browser: readonly string[];
}

/** Langue au démarrage : forcée, sinon mémorisée, sinon celle du navigateur, sinon le français. */
export function initialLocale(h: LocaleHints, ready: readonly Locale[] = READY, offered: readonly Locale[] = OFFERED): Locale {
  const forced = h.forced?.toLowerCase() ?? '';
  if (isLocale(forced) && ready.includes(forced)) return forced;
  return resolveLocale(h.stored ? [h.stored, ...h.browser] : h.browser, offered);
}

/** Nom de chaque langue, écrit dans cette langue. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = {
  fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', it: 'Italiano',
};
