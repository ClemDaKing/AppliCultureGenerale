// Page de tous les classements : le podium de chaque jeu, par catégorie et par thème (à partir du registre).
import type { ThemeRegistry } from '../../core/registry';
import type { Mode, Theme } from '../../core/types';
import { useLanguage } from '../i18n/language';
import { ThemePodiums } from './ThemePodiums';

interface Props {
  readonly registry: ThemeRegistry;
  readonly uid: string | null;
  readonly onBoard: (theme: Theme, mode: Mode) => void;
  readonly onHome: () => void;
}

export function AllBoards({ registry, uid, onBoard, onHome }: Props) {
  const { online: { home, boards: t } } = useLanguage().t;
  return (
    <section className="account allboards">
      <button type="button" className="btn back" onClick={onHome}>{home}</button>
      <h1>{t.all}</h1>
      <p className="muted">{t.allIntro}</p>
      {registry.categories().map((c) => (
        <div className="hubcat" key={c.id}>
          <h2 className="label">{c.label}</h2>
          {c.themes.map((t) => (
            <ThemePodiums key={t.id} theme={t} uid={uid} onBoard={onBoard} />
          ))}
        </div>
      ))}
    </section>
  );
}
