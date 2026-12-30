// Langue de l'interface, lue par tous les écrans. Sans fournisseur (tests), c'est le français.
import { createContext, use } from 'react';
import { formatsFor, type Formats } from '../../core/i18n/format';
import type { Locale } from '../../core/i18n/locale';
import { FR, type LocalePack } from '../../core/i18n/pack';

export interface Language {
  readonly pack: LocalePack;
  /** Textes des écrans. */
  readonly t: LocalePack['ui'];
  /** Textes du moteur. */
  readonly engine: LocalePack['engine'];
  readonly formats: Formats;
  /** Change de langue et mémorise ce choix. */
  readonly choose: (locale: Locale) => void;
  /** Langue en cours de téléchargement. */
  readonly pending: Locale | null;
  /** Abandonne ce téléchargement : la langue ne change jamais au milieu d'une partie. */
  readonly cancel: () => void;
}

type Choice = Pick<Language, 'choose' | 'pending' | 'cancel'>;
const FIXED: Choice = { choose: () => undefined, pending: null, cancel: () => undefined };

export function languageOf(pack: LocalePack, choice: Choice = FIXED): Language {
  return { pack, t: pack.ui, engine: pack.engine, formats: formatsFor(pack.locale), ...choice };
}

export const LanguageContext = createContext<Language>(languageOf(FR));
export const useLanguage = (): Language => use(LanguageContext);
