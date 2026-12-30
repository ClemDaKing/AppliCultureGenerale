// Aiguillage vers le renderer de chaque typologie.
// Ajouter une typologie : `tsc` signale ici chaque `assertNever` à compléter.
import { assertNever } from '../../core/assertNever';
import type { AnswerResult, QuestionView } from '../../core/question';
import type { SessionState } from '../../core/session';
import type { Theme } from '../../core/types';
import { Rich } from '../i18n/Rich';
import { useLanguage } from '../i18n/language';
import { AttributeCard, AttributeSample } from './attribute/AttributeCard';
import { GeoClickedNote, GeoMiniMap } from './geo/GeoExtras';
import { GeoQuizMap } from './geo/GeoQuizMap';
import { GeoReviewMap, type Selection } from './geo/GeoReviewMap';
import { MatrixMini, MatrixReview } from './matrix/MatrixExtras';
import { MatrixQuiz } from './matrix/MatrixQuiz';
import { TimelineMini, TimelineReview } from './timeline/TimelineExtras';
import { TimelineQuiz } from './timeline/TimelineQuiz';
import { FlagGallery, FlagMosaic } from './visual/FlagGallery';

export type { Selection };

export function QuizVisual(props: {
  readonly theme: Theme;
  readonly session: SessionState;
  readonly view: QuestionView;
  readonly onAnswer: (result: AnswerResult) => void;
}) {
  const { theme } = props;
  switch (theme.typology) {
    case 'geo-map':
      return <GeoQuizMap {...props} theme={theme} />;
    case 'visual-ident':
    case 'attribute-quiz':
      return null;
    case 'structured-matrix':
      return <MatrixQuiz {...props} theme={theme} />;
    case 'chronology-timeline':
      return <TimelineQuiz {...props} theme={theme} />;
    default:
      return assertNever(theme);
  }
}

export function ReviewVisual(props: {
  readonly theme: Theme;
  readonly selection: Selection | null;
  readonly onPick: (id: string) => void;
}) {
  const { theme } = props;
  switch (theme.typology) {
    case 'geo-map':
      return <GeoReviewMap {...props} theme={theme} />;
    case 'visual-ident':
      return <FlagGallery {...props} theme={theme} />;
    case 'structured-matrix':
      return <MatrixReview {...props} theme={theme} />;
    case 'chronology-timeline':
      return <TimelineReview {...props} theme={theme} />;
    case 'attribute-quiz':
      return <AttributeCard {...props} theme={theme} />;
    default:
      return assertNever(theme);
  }
}

/** Illustration de la grande carte de mode sur l'accueil. */
export function ModeIllustration({ theme }: { readonly theme: Theme }) {
  switch (theme.typology) {
    case 'geo-map':
      return <GeoMiniMap theme={theme} />;
    case 'visual-ident':
      return <FlagMosaic />;
    case 'structured-matrix':
      return <MatrixMini theme={theme} />;
    case 'chronology-timeline':
      return <TimelineMini theme={theme} />;
    case 'attribute-quiz':
      return <AttributeSample theme={theme} />;
    default:
      return assertNever(theme);
  }
}

/** Précision après une réponse donnée en cliquant sur le visuel. */
export function ClickedNote({ theme, pickedId, name }: {
  readonly theme: Theme;
  readonly pickedId: string;
  readonly name: string;
}) {
  const { note } = useLanguage().t;
  switch (theme.typology) {
    case 'geo-map':
      return <GeoClickedNote theme={theme} pickedId={pickedId} name={name} />;
    case 'visual-ident':
    case 'attribute-quiz':
      return <span><Rich text={note.chose(name)} /></span>;
    case 'structured-matrix':
    case 'chronology-timeline':
      return <span><Rich text={note.clicked(name)} /></span>;
    default:
      return assertNever(theme);
  }
}
