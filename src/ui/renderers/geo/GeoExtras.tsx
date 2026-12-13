// Petits éléments propres à la carte : mini-carte de l'accueil, précision après un mauvais clic.
import { DEP_PATHS, FRANCE_SIZE, RIVER_PATHS } from '../../../core/geo';
import { RIVS } from '../../../core/themes/rivieres';
import type { GeoMapTheme } from '../../../core/types';
import { Plate } from '../../Plate';

const LAND = Object.values(DEP_PATHS).join('');
/** Fleuves et grands cours d'eau dessinés sur la mini-carte. */
const LINES = RIVS.filter((r) => r.fleuve || r.big).map((r) => RIVER_PATHS[r.key] ?? '').join('');

export function GeoMiniMap({ theme }: { readonly theme: GeoMapTheme }) {
  return (
    <svg viewBox={`0 0 ${FRANCE_SIZE.w} ${FRANCE_SIZE.h}`} aria-hidden="true">
      <path className="land" d={LAND} />
      {theme.layer === 'riv' && <path className="lines" d={LINES} />}
    </svg>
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
