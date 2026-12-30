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
  const [pending, setPending] = useState<Locale | null>(null);
  /** Dernière langue demandée : un chargement plus lent, demandé avant, ne la remplace pas. */
  const wanted = useRef<Locale | null>(null);

  const choose = useCallback((locale: Locale) => {
    wanted.current = locale;
    setPending(locale);
    loadPack(locale).then(
      (next) => {
        if (wanted.current !== locale) return;
        setPending(null);
        setPack(next);
        rememberLocale(locale);
      },
      // Hors ligne, langue jamais téléchargée : on garde la langue courante.
      () => {
        if (wanted.current === locale) setPending(null);
      },
    );
  }, []);

  const cancel = useCallback(() => {
    wanted.current = null;
    setPending(null);
  }, []);

  useEffect(() => {
    document.documentElement.lang = pack.locale;
    document.querySelector('meta[name="description"]')?.setAttribute('content', pack.ui.siteDescription);
    setAuthLanguage(pack.locale);
  }, [pack]);

  const language = useMemo(() => languageOf(pack, { choose, pending, cancel }), [pack, choose, pending, cancel]);
  return <LanguageContext value={language}>{children}</LanguageContext>;
}
