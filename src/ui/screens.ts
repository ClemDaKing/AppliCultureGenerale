// Écrans de l'appli.
import type { RecordResult } from '../core/records';
import type { SessionState } from '../core/session';
import type { Mode } from '../core/types';

export type Screen =
  | { readonly view: 'home' }
  | { readonly view: 'theme' }
  | { readonly view: 'quiz' | 'end'; readonly game: number; readonly mode: Mode; readonly session: SessionState; readonly record?: RecordResult | null }
  | { readonly view: 'rev' }
  | { readonly view: 'account' }
  | { readonly view: 'board'; readonly themeId: string; readonly mode: Mode }
  | { readonly view: 'boards' }
  | { readonly view: 'privacy'; readonly from: 'home' | 'account' }
  | { readonly view: 'deletion' };

export const HOME: Screen = { view: 'home' };
