// Verdict après une réponse : encouragement, précision et fiche de l'item.
import { assertNever } from '../../core/assertNever';
import type { AnswerNote } from '../../core/question';
import type { Feedback as FeedbackData } from '../../core/session';
import type { Fiche as FicheData, Theme } from '../../core/types';
import { Fiche } from '../Fiche';
import { Rich } from '../i18n/Rich';
import { useLanguage } from '../i18n/language';
import { ClickedNote } from '../renderers';

function Note({ note, theme }: { readonly note: AnswerNote; readonly theme: Theme }) {
  const { note: t } = useLanguage().t;
  switch (note.kind) {
    case 'spelling':
      return <span><Rich text={t.spelling(note.right)} /></span>;
    case 'wrote':
      return <span>{t.wrote(note.given)}</span>;
    case 'clicked':
      return <ClickedNote theme={theme} pickedId={note.pickedId} name={note.name} />;
    default:
      return assertNever(note);
  }
}

export function Feedback({ feedback, fiche, theme }: {
  readonly feedback: FeedbackData;
  readonly fiche: FicheData;
  readonly theme: Theme;
}) {
  return (
    <div className={feedback.ok ? 'feedback ok' : 'feedback bad'}>
      <strong>{feedback.head}</strong>
      {feedback.note && <Note note={feedback.note} theme={theme} />}
      <Fiche fiche={fiche} />
    </div>
  );
}
