// Carte d'un mode de jeu sur l'accueil (avec record et accès au classement), et carte « Réviser ».
import type { ReactNode } from 'react';
import type { Best } from '../../core/records';
import type { Mode, Theme } from '../../core/types';
import { SubjectView } from '../Fiche';
import { ModeIllustration } from '../renderers';

const bestText = (b: Best | null) => (b ? `Record : ${b.score} / ${b.n}` : 'Pas encore joué');

/** La carte et, à côté (un bouton ne peut pas en contenir un autre), le bouton du classement. */
function Cell({ big, onBoard, children }: { readonly big: boolean; readonly onBoard: () => void; readonly children: ReactNode }) {
  return (
    <div className={big ? 'modecell big' : 'modecell'}>
      {children}
      <button type="button" className="boardbtn" onClick={onBoard}>Classement</button>
    </div>
  );
}

export function ModeCard({ theme, mode, best, onStart, onBoard }: {
  readonly theme: Theme;
  readonly mode: Mode;
  readonly best: Best | null;
  readonly onStart: () => void;
  readonly onBoard: () => void;
}) {
  return (
    <Cell big={mode.big === true} onBoard={onBoard}>
      <ModeButton theme={theme} mode={mode} best={best} onStart={onStart} />
    </Cell>
  );
}

function ModeButton({ theme, mode, best, onStart }: {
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
