// Fournit la langue à tous les écrans, et l'annonce au navigateur et aux e-mails du compte.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadPack } from '../../core/i18n/load';
import type { Locale } from '../../core/i18n/locale';
import type { LocalePack } from '../../core/i18n/pack';
import { setAuthLanguage } from '../online/firebase';
import { rememberLocale } from './browserLocale';
import { LanguageContext, languageOf } from './language';

export function LanguageProvider({ initial, children }: { readonly initial: LocalePack; readonly children: ReactNode }) {
  const [pack, setPack] = useState(initial);
  /** Dernière langue demandée : un chargement plus lent, demandé avant, ne la remplace pas. */
  const wanted = useRef<Locale>(initial.locale);

  const choose = useCallback((locale: Locale) => {
    wanted.current = locale;
    loadPack(locale).then(
      (next) => {
        if (wanted.current !== locale) return;
        setPack(next);
        rememberLocale(locale);
      },
      // Hors ligne, langue jamais téléchargée : on garde la langue courante.
      () => undefined,
    );
  }, []);

  useEffect(() => {
    document.documentElement.lang = pack.locale;
    document.querySelector('meta[name="description"]')?.setAttribute('content', pack.ui.siteDescription);
    setAuthLanguage(pack.locale);
  }, [pack]);

  return <LanguageContext value={useMemo(() => languageOf(pack, choose), [pack, choose])}>{children}</LanguageContext>;
}
