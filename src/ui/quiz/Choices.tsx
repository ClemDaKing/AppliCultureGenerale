// QCM : jusqu'à 4 boutons, raccourcis clavier 1 à 4.
import { useEffect } from 'react';
import { assertNever } from '../../core/assertNever';
import type { ChoiceDisplay } from '../../core/question';
import { Flag } from '../Flag';
import { useLanguage } from '../i18n/language';

function ChoiceContent({ value, display, n }: { readonly value: string; readonly display: ChoiceDisplay; readonly n: number }) {
  const { quiz } = useLanguage().t;
  switch (display) {
    case 'text':
      return <span>{value}</span>;
    case 'flag':
      return <Flag code={value} label={quiz.flag(n)} />;
    default:
      return assertNever(display);
  }
}

interface Props {
  readonly choices: readonly string[];
  readonly display: ChoiceDisplay;
  /** Bonne réponse, surlignée en vert après la réponse. */
  readonly right: string;
  /** Choix de l'élève, `null` tant qu'il n'a pas répondu. */
  readonly chosen: string | null;
  readonly answered: boolean;
  readonly onChoose: (value: string) => void;
}

export function Choices({ choices, display, right, chosen, answered, onChoose }: Props) {
  useEffect(() => {
    if (answered) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const k = Number(e.key);
      const value = Number.isInteger(k) && k >= 1 ? choices[k - 1] : undefined;
      if (value !== undefined) onChoose(value);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [answered, choices, onChoose]);

  return (
    <div className={display === 'text' ? 'choices' : `choices ${display}s`}>
      {choices.map((c, k) => {
        const cls = answered && c === right ? 'choice ok' : answered && c === chosen ? 'choice bad' : 'choice';
        return (
          <button key={c} className={cls} disabled={answered} onClick={() => onChoose(c)}>
            <kbd>{k + 1}</kbd><ChoiceContent value={c} display={display} n={k + 1} />
          </button>
        );
      })}
    </div>
  );
}
