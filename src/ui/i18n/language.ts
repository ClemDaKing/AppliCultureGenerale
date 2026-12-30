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
}

export function languageOf(pack: LocalePack, choose: (locale: Locale) => void = () => undefined): Language {
  return { pack, t: pack.ui, engine: pack.engine, formats: formatsFor(pack.locale), choose };
}

export const LanguageContext = createContext<Language>(languageOf(FR));
export const useLanguage = (): Language => use(LanguageContext);
