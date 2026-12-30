// Message affiché à la place d'un classement qui n'a pas pu être lu.
import type { OnlineError } from '../../core/online/services';
import type { Language } from '../i18n/language';

export function boardError(error: OnlineError, { engine, t }: Language): string {
  return error === 'offline' ? t.online.boards.offline : engine.errors[error];
}
