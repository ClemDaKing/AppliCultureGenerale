// Accueil : tous les thèmes, regroupés par catégorie (à partir du registre).
import type { ThemeRegistry } from '../../core/registry';
import type { Theme } from '../../core/types';
import { useLanguage } from '../i18n/language';

interface Props {
  readonly registry: ThemeRegistry;
  /** Dernier thème ouvert, mis en avant. */
  readonly lastId: string;
  readonly onTheme: (theme: Theme) => void;
}

export function Hub({ registry, lastId, onTheme }: Props) {
  const { hub } = useLanguage().t;
  const games = (t: Theme) => hub.games(t.modes.length);
  return (
    <section id="hub">
      <div className="hero">
        <h1>{hub.title}</h1>
        <p>{hub.intro}</p>
      </div>
      {registry.categories().map((c) => (
        <div className="hubcat" key={c.id}>
          <h2 className="label">{c.label}</h2>
          <div className="hubgrid">
            {c.themes.map((t) => (
              <button key={t.id} type="button" className={t.id === lastId ? 'hubtheme last' : 'hubtheme'} onClick={() => onTheme(t)}>
                <strong>{t.tab}</strong>
                <small>{t.id === lastId ? hub.lastOpened(games(t)) : games(t)}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
