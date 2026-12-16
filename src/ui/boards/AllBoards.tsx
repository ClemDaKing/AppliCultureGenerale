// Page de tous les classements : le podium de chaque jeu, par catégorie et par thème (à partir du registre).
import type { ThemeRegistry } from '../../core/registry';
import type { Mode, Theme } from '../../core/types';
import { ThemePodiums } from './ThemePodiums';

interface Props {
  readonly registry: ThemeRegistry;
  readonly uid: string | null;
  readonly onBoard: (theme: Theme, mode: Mode) => void;
  readonly onHome: () => void;
}

export function AllBoards({ registry, uid, onBoard, onHome }: Props) {
  return (
    <section className="account allboards">
      <button type="button" className="btn back" onClick={onHome}>← Accueil</button>
      <h1>Classements</h1>
      <p className="muted">
        Les trois premiers de chaque jeu, en 10 questions à 4 choix (ou la partie complète quand le jeu est plus court).
        « Voir tout » montre les autres formats.
      </p>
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
