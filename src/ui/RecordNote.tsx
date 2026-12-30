// Ligne de fin de partie sur le record : premier, battu ou conservé.
import { assertNever } from '../core/assertNever';
import type { RecordResult } from '../core/records';
import { useLanguage } from './i18n/language';

export function RecordNote({ result }: { readonly result: RecordResult }) {
  const { end: t } = useLanguage().t;
  // Zéro bonne réponse n'a rien d'un record à montrer.
  if (result.best.score === 0) return null;
  switch (result.kind) {
    case 'first':
      return <p className="recnote">{t.firstRecord}</p>;
    case 'beaten':
      return <p className="recnote new"><b>{t.newRecord}</b> {t.oldRecord(result.previous.score, result.previous.n)}</p>;
    case 'kept':
      return <p className="recnote">{t.record(result.best.score, result.best.n)}</p>;
    default:
      return assertNever(result);
  }
}
