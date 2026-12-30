// Jour courant, à l'heure de l'appareil : injecté dans core/mastery.
import { dayNumber } from '../core/mastery';

export const today = (): number => dayNumber(new Date());
