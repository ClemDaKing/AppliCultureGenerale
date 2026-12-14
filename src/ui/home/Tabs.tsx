// Navigation de l'accueil : catégories (onglets), puis thèmes de la catégorie (pastilles).
// Revenir sur une catégorie rouvre le dernier thème choisi dans celle-ci.
import { useRef } from 'react';
import type { ThemeRegistry } from '../../core/registry';
import type { Category, Theme } from '../../core/types';

interface Props {
  readonly registry: ThemeRegistry;
  readonly theme: Theme;
  readonly onTab: (themeId: string) => void;
}

export function Tabs({ registry, theme, onTab }: Props) {
  const categories = registry.categories();
  /** Dernier thème ouvert dans chaque catégorie, le temps de la visite. */
  const last = useRef(new Map<Category, string>());
  last.current.set(theme.category, theme.id);
  const current = categories.find((c) => c.id === theme.category);

  const openCategory = (id: Category) => {
    const cat = categories.find((c) => c.id === id);
    const target = last.current.get(id) ?? cat?.themes[0]?.id;
    if (target && target !== theme.id) onTab(target);
  };

  return (
    <>
      <div className="tabs cats" role="tablist" aria-label="Catégories">
        {categories.map((c) => (
          <button key={c.id} role="tab" id={`cat-${c.id}`} aria-selected={c.id === theme.category} onClick={() => openCategory(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      {current && current.themes.length > 1 && (
        <div className="subtabs" role="tablist" aria-label={`Thèmes : ${current.label}`}>
          {current.themes.map((t) => (
            <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={t.id === theme.id} onClick={() => onTab(t.id)}>
              {t.tab}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
