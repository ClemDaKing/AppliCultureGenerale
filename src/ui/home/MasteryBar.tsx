// Page d'un thème, une fois commencé : avancement des questions acquises, et partie « À revoir ».
import type { MasteryProgress } from '../../core/mastery';
import { useLanguage } from '../i18n/language';

interface Props {
  readonly progress: MasteryProgress;
  readonly onReview: () => void;
}

export function MasteryBar({ progress: p, onReview }: Props) {
  const { mastery: t } = useLanguage().t;
  const done = p.known === p.total;
  return (
    <div className={done ? 'mastery done' : 'mastery'}>
      <strong>{done ? t.done : t.known(p.known, p.total)}</strong>
      {/* Même information que le texte, juste avant. */}
      <div className="progress" aria-hidden="true"><div style={{ width: `${(p.known / p.total) * 100}%` }} /></div>
      {!done && <small>{p.later > 0 ? t.later(p.later) : t.rule}</small>}
      {p.review > 0 && <button type="button" className="btn" onClick={onReview}>{t.review(p.review)}</button>}
    </div>
  );
}
