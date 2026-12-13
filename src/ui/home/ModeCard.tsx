// Carte d'un mode de jeu sur l'accueil (avec record), et carte « Réviser ».
import type { Best } from '../../core/records';
import type { Mode, Theme } from '../../core/types';
import { SubjectView } from '../Fiche';
import { ModeIllustration } from '../renderers';

const bestText = (b: Best | null) => (b ? `Record : ${b.score} / ${b.n}` : 'Pas encore joué');

export function ModeCard({ theme, mode, best, onStart }: {
  readonly theme: Theme;
  readonly mode: Mode;
  readonly best: Best | null;
  readonly onStart: () => void;
}) {
  if (mode.big) {
    return (
      <button className="mode big" onClick={onStart}>
        <h2>{mode.title}</h2>
        <p>{mode.desc}</p>
        <ModeIllustration theme={theme} />
        <span className="rec">{bestText(best)}</span>
      </button>
    );
  }
  return (
    <button className="mode" onClick={onStart}>
      <h2>{mode.title}</h2>
      {mode.example ? (
        <div className="ex">
          <SubjectView subject={mode.example[0]} />
          <i>→</i>
          <SubjectView subject={mode.example[1]} />
        </div>
      ) : (
        <p>{mode.desc}</p>
      )}
      <span className="rec">{bestText(best)}</span>
    </button>
  );
}

export function ReviewCard({ theme, onOpen }: { readonly theme: Theme; readonly onOpen: () => void }) {
  return (
    <button className="mode" onClick={onOpen}>
      <h2>Réviser</h2>
      <p>{theme.review.cardDesc}</p>
      <span className="rec">Sans score</span>
    </button>
  );
}
