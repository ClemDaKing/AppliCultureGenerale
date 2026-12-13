// Aiguillage vers le renderer de chaque typologie.
// Ajouter une typologie : `tsc` signale ici chaque `assertNever` à compléter.
import { assertNever } from '../../core/assertNever';
import type { AnswerResult, QuestionView } from '../../core/question';
import type { SessionState } from '../../core/session';
import type { Theme } from '../../core/types';
import { GeoClickedNote, GeoMiniMap } from './geo/GeoExtras';
import { GeoQuizMap } from './geo/GeoQuizMap';
import { GeoReviewMap, type Selection } from './geo/GeoReviewMap';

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
    default:
      return assertNever(theme.typology);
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
    default:
      return assertNever(theme.typology);
  }
}

/** Illustration de la grande carte de mode sur l'accueil. */
export function ModeIllustration({ theme }: { readonly theme: Theme }) {
  switch (theme.typology) {
    case 'geo-map':
      return <GeoMiniMap theme={theme} />;
    default:
      return assertNever(theme.typology);
  }
}

/** Précision après une réponse donnée en cliquant sur le visuel. */
export function ClickedNote({ theme, pickedId, name }: {
  readonly theme: Theme;
  readonly pickedId: string;
  readonly name: string;
}) {
  switch (theme.typology) {
    case 'geo-map':
      return <GeoClickedNote theme={theme} pickedId={pickedId} name={name} />;
    default:
      return assertNever(theme.typology);
  }
}
