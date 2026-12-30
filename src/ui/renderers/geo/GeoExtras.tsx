// Petits éléments propres à la carte : mini-carte de l'accueil, précision après un mauvais clic.
import { Suspense, use, useMemo } from 'react';
import { assertNever } from '../../../core/assertNever';
import { loadGeo, type MapId } from '../../../core/geo';
import { itemOf } from '../../../core/queue';
import type { GeoLayer, GeoMapTheme } from '../../../core/types';
import { SubjectView } from '../../Fiche';
import { Rich } from '../../i18n/Rich';
import { useLanguage } from '../../i18n/language';

export function GeoMiniMap({ theme }: { readonly theme: GeoMapTheme }) {
  const { w, h } = theme.map.size;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <Suspense fallback={null}>
        <MiniPaths map={theme.map.id} layer={theme.layer} />
      </Suspense>
    </svg>
  );
}

function MiniPaths({ map, layer }: { readonly map: MapId; readonly layer: GeoLayer }) {
  const geo = use(loadGeo(map));
  const land = useMemo(() => Object.values(geo.areas).join(''), [geo]);
  /** Fleuves et grands cours d'eau, ou villes, dessinés sur la mini-carte. */
  const lines = useMemo(() => {
    switch (layer.kind) {
      case 'area': return '';
      case 'line': return layer.mini.map((id) => geo.lines[id] ?? '').join('');
      case 'point': return Object.values(geo.points).map(({ x, y }) => `M${x} ${y}h0`).join('');
      default: return assertNever(layer);
    }
  }, [geo, layer]);
  return (
    <>
      <path className="land" d={land} />
      {lines && <path className={layer.kind === 'point' ? 'lines dots' : 'lines'} d={lines} />}
    </>
  );
}

export function GeoClickedNote({ theme, pickedId, name }: {
  readonly theme: GeoMapTheme;
  readonly pickedId: string;
  readonly name: string;
}) {
  const { note } = useLanguage().t;
  const tag = theme.pickedTag?.(itemOf(theme, pickedId));
  // Repère (plaque) : départements, en français seulement.
  if (tag) {
    return (
      <span>Vous avez cliqué sur <SubjectView subject={tag} /> <b>{name}</b>. La bonne réponse clignote en vert.</span>
    );
  }
  return <span><Rich text={note.clicked(name)} /></span>;
}
