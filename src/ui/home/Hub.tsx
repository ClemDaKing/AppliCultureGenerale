// Accueil : tous les thèmes, regroupés par catégorie (à partir du registre).
import { loadMastery, masteryProgress } from '../../core/mastery';
import type { StorageAdapter } from '../../core/records';
import type { ThemeRegistry } from '../../core/registry';
import type { Theme } from '../../core/types';
import { today } from '../today';
import { useLanguage } from '../i18n/language';

interface Props {
  readonly registry: ThemeRegistry;
  /** Dernier thème ouvert, mis en avant. */
  readonly lastId: string;
  readonly storage: StorageAdapter;
  readonly onTheme: (theme: Theme) => void;
}

export function Hub({ registry, lastId, storage, onTheme }: Props) {
  const { hub, mastery } = useLanguage().t;
  const day = today();
  /** « 7 jeux », suivi de l'avancement une fois le thème commencé. */
  const games = (t: Theme) => {
    const p = masteryProgress(t, loadMastery(storage, t.id), day);
    const n = hub.games(t.modes.length);
    return p ? `${n} · ${p.percent === 100 ? mastery.finished : mastery.percent(p.percent)}` : n;
  };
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
