// Choix de la langue, sur l'accueil. Absent tant qu'une seule langue est proposée.
import { LOCALE_NAMES, OFFERED } from '../../core/i18n/load';
import type { Locale } from '../../core/i18n/locale';
import { useLanguage } from './language';

export function LanguagePicker({ offered = OFFERED }: { readonly offered?: readonly Locale[] }) {
  const { pack, t, choose } = useLanguage();
  if (offered.length < 2) return null;
  // Une langue ouverte par `?lang=` mais pas encore proposée figure aussi dans la liste.
  const locales = offered.includes(pack.locale) ? offered : [...offered, pack.locale];
  return (
    <select
      className="btn small langpick"
      aria-label={t.language}
      value={pack.locale}
      onChange={(e) => {
        const next = locales.find((l) => l === e.target.value);
        if (next) choose(next);
      }}
    >
      {locales.map((l) => <option key={l} value={l} lang={l}>{LOCALE_NAMES[l]}</option>)}
    </select>
  );
}
