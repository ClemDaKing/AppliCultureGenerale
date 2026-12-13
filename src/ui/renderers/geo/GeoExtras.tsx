// Petits éléments propres à la carte : mini-carte de l'accueil, précision après un mauvais clic.
import { Suspense, use, useMemo } from 'react';
import { FRANCE_SIZE, loadGeo } from '../../../core/geo';
import { RIVS } from '../../../core/themes/rivieres';
import type { GeoMapTheme } from '../../../core/types';
import { Plate } from '../../Plate';

export function GeoMiniMap({ theme }: { readonly theme: GeoMapTheme }) {
  return (
    <svg viewBox={`0 0 ${FRANCE_SIZE.w} ${FRANCE_SIZE.h}`} aria-hidden="true">
      <Suspense fallback={null}>
        <MiniPaths rivers={theme.layer === 'riv'} />
      </Suspense>
    </svg>
  );
}

function MiniPaths({ rivers }: { readonly rivers: boolean }) {
  const geo = use(loadGeo());
  const land = useMemo(() => Object.values(geo.deps).join(''), [geo]);
  /** Fleuves et grands cours d'eau dessinés sur la mini-carte. */
  const lines = useMemo(() => RIVS.filter((r) => r.fleuve || r.big).map((r) => geo.rivers[r.key] ?? '').join(''), [geo]);
  return (
    <>
      <path className="land" d={land} />
      {rivers && <path className="lines" d={lines} />}
    </>
  );
}

export function GeoClickedNote({ theme, pickedId, name }: {
  readonly theme: GeoMapTheme;
  readonly pickedId: string;
  readonly name: string;
}) {
  if (theme.layer === 'dep') {
    return (
      <span>Vous avez cliqué sur <Plate num={pickedId} /> <b>{name}</b>. La bonne réponse clignote en vert.</span>
    );
  }
  return <span>Vous avez cliqué sur <b>{name}</b> (en rouge). La bonne réponse clignote en vert.</span>;
}
