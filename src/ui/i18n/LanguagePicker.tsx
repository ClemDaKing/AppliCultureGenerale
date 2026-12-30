// Choix de la langue, sur l'accueil. Absent tant qu'une seule langue est proposée.
import { useEffect } from 'react';
import { LOCALE_NAMES, OFFERED } from '../../core/i18n/load';
import type { Locale } from '../../core/i18n/locale';
import { useLanguage } from './language';

export function LanguagePicker({ offered = OFFERED }: { readonly offered?: readonly Locale[] }) {
  const { pack, t, choose, pending, cancel } = useLanguage();
  // Quitter l'accueil abandonne un chargement en cours : le thème ouvert n'existe peut-être pas dans l'autre langue.
  useEffect(() => cancel, [cancel]);
  if (offered.length < 2) return null;
  // Une langue ouverte par `?lang=` mais pas encore proposée figure aussi dans la liste.
  const locales = offered.includes(pack.locale) ? offered : [...offered, pack.locale];
  return (
    <select
      className="btn small langpick"
      aria-label={t.language}
      aria-busy={pending !== null || undefined}
      value={pending ?? pack.locale}
      onChange={(e) => {
        const next = locales.find((l) => l === e.target.value);
        if (next) choose(next);
      }}
    >
      {locales.map((l) => <option key={l} value={l} lang={l}>{LOCALE_NAMES[l]}</option>)}
    </select>
  );
}
