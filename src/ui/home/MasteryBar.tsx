// Page d'un thème : avancement des questions acquises, une fois le thème commencé.
import type { MasteryProgress } from '../../core/mastery';
import { useLanguage } from '../i18n/language';

export function MasteryBar({ progress: p }: { readonly progress: MasteryProgress }) {
  const { mastery: t } = useLanguage().t;
  const done = p.known === p.total;
  return (
    <div className={done ? 'mastery done' : 'mastery'}>
      <strong>{done ? t.done : t.known(p.known, p.total)}</strong>
      {/* Même information que le texte, juste avant. */}
      <div className="progress" aria-hidden="true"><div style={{ width: `${(p.known / p.total) * 100}%` }} /></div>
      {!done && <small>{p.pending > 0 ? t.pending(p.pending) : t.rule}</small>}
    </div>
  );
}
