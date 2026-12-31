// Titre de la page et adresse, tenus à jour avec l'écran affiché.
import { useEffect } from 'react';
import { useLanguage } from '../i18n/language';
import { staleAddress } from '../pageAddress';
import type { Screen } from '../screens';

export function usePageInfo(view: Screen['view'], themeTitle: string): void {
  const { t } = useLanguage();
  const page = view === 'privacy' ? t.privacy.title : view === 'deletion' ? t.deletion.title : view === 'account' ? t.online.account.title : null;
  const title = view === 'home' ? t.siteTitle : page ? `${page} – ${t.siteTitle}` : themeTitle;

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    const url = staleAddress(window.location.href, view);
    if (url) window.history.replaceState(window.history.state, '', url);
  }, [view]);
}
