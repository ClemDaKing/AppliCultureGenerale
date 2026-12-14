// Petits éléments propres à la carte : mini-carte de l'accueil, précision après un mauvais clic.
import { Suspense, use, useMemo } from 'react';
import { loadGeo, type MapId } from '../../../core/geo';
import { itemOf } from '../../../core/queue';
import type { GeoLayer, GeoMapTheme } from '../../../core/types';
import { SubjectView } from '../../Fiche';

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
  /** Fleuves et grands cours d'eau dessinés sur la mini-carte. */
  const lines = useMemo(() => (layer.kind === 'line' ? layer.mini.map((id) => geo.lines[id] ?? '').join('') : ''), [geo, layer]);
  return (
    <>
      <path className="land" d={land} />
      {lines && <path className="lines" d={lines} />}
    </>
  );
}

export function GeoClickedNote({ theme, pickedId, name }: {
  readonly theme: GeoMapTheme;
  readonly pickedId: string;
  readonly name: string;
}) {
  const tag = theme.pickedTag?.(itemOf(theme, pickedId));
  if (tag) {
    return (
      <span>Vous avez cliqué sur <SubjectView subject={tag} /> <b>{name}</b>. La bonne réponse clignote en vert.</span>
    );
  }
  return <span>Vous avez cliqué sur <b>{name}</b> (en rouge). La bonne réponse clignote en vert.</span>;
}
