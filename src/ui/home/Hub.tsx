// Accueil : tous les thèmes, regroupés par catégorie (à partir du registre).
import type { ThemeRegistry } from '../../core/registry';
import type { Theme } from '../../core/types';

interface Props {
  readonly registry: ThemeRegistry;
  /** Dernier thème ouvert, mis en avant. */
  readonly lastId: string;
  readonly onTheme: (theme: Theme) => void;
}

const games = (t: Theme) => `${t.modes.length} jeu${t.modes.length > 1 ? 'x' : ''}`;

export function Hub({ registry, lastId, onTheme }: Props) {
  return (
    <section id="hub">
      <div className="hero">
        <h1>Table d’écolier</h1>
        <p>Choisissez un thème, puis un jeu.</p>
      </div>
      {registry.categories().map((c) => (
        <div className="hubcat" key={c.id}>
          <h2 className="label">{c.label}</h2>
          <div className="hubgrid">
            {c.themes.map((t) => (
              <button key={t.id} type="button" className={t.id === lastId ? 'hubtheme last' : 'hubtheme'} onClick={() => onTheme(t)}>
                <strong>{t.tab}</strong>
                <small>{t.id === lastId ? `Dernier ouvert · ${games(t)}` : games(t)}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
