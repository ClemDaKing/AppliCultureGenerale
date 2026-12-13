// Carte de révision : toujours cliquable, survol nommé, item sélectionné en jaune.
import { useEffect, useMemo, useRef } from 'react';
import { itemOf } from '../../../core/queue';
import type { GeoMapTheme } from '../../../core/types';
import { GeoMap, type MapHandle } from './GeoMap';
import type { Marks } from './GeoPaths';

export interface Selection {
  readonly id: string;
  /** Sélection faite sur la carte (pas de zoom) ou dans le tableau (zoom sur l'item). */
  readonly fromMap: boolean;
}

export interface GeoReviewMapProps {
  readonly theme: GeoMapTheme;
  readonly selection: Selection | null;
  readonly onPick: (id: string) => void;
}

export function GeoReviewMap({ theme, selection, onPick }: GeoReviewMapProps) {
  const map = useRef<MapHandle>(null);
  const marks: Marks = useMemo(() => (selection ? new Map([[selection.id, 'sel']]) : new Map()), [selection]);

  useEffect(() => {
    if (selection && !selection.fromMap && map.current?.boxOf(selection.id)) map.current.zoomTo([selection.id], 320);
  }, [selection]);

  return (
    <GeoMap
      ref={map}
      layer={theme.layer}
      marks={marks}
      live
      onPick={onPick}
      hoverLabel={(id) => theme.hoverLabel(itemOf(theme, id))}
    />
  );
}
