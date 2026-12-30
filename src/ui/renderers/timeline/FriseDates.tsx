// Dates sous une longue frise : toucher une date y amène, et la date affichée est repérée.
import { useCallback, useState, type RefObject } from 'react';
import { jumpTicks, nearestTick, position, yearAt } from '../../../core/chrono';
import type { ChronologyTimelineTheme } from '../../../core/types';
import { centerOn, useScrollWatch } from '../../hooks/useScrollBox';
import { useLanguage } from '../../i18n/language';

/** Les dates n'apparaissent que si la frise dépasse ce nombre d'écrans. */
const LONG = 2;

export function FriseDates({ theme, scroller }: {
  readonly theme: ChronologyTimelineTheme;
  readonly scroller: RefObject<HTMLDivElement | null>;
}) {
  const { map: t } = useLanguage().t;
  const { range } = theme;
  const dates = jumpTicks(theme.ticks);
  /** Date la plus proche du milieu de l'écran ; `null` : frise courte, pas de dates. */
  const [current, setCurrent] = useState<number | null>(null);

  useScrollWatch(scroller, useCallback((box: HTMLElement) => {
    const middle = (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth;
    const long = box.scrollWidth > LONG * box.clientWidth;
    setCurrent(long ? nearestTick(yearAt(middle, range), jumpTicks(theme.ticks)) : null);
  }, [range, theme.ticks]));

  if (current === null) return null;
  const go = (year: number) => {
    const box = scroller.current;
    if (box) centerOn(box, position(year, range) * box.scrollWidth);
  };
  return (
    <div className="fridates" role="group" aria-label={t.dates}>
      {dates.map((y) => (
        <button key={y} type="button" aria-current={y === current || undefined} onClick={() => go(y)}>{y}</button>
      ))}
    </div>
  );
}
