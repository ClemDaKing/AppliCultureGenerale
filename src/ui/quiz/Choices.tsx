// QCM : jusqu'à 4 boutons, raccourcis clavier 1 à 4.
import { useEffect } from 'react';

interface Props {
  readonly choices: readonly string[];
  /** Bonne réponse, surlignée en vert après la réponse. */
  readonly right: string;
  /** Choix de l'élève, `null` tant qu'il n'a pas répondu. */
  readonly chosen: string | null;
  readonly answered: boolean;
  readonly onChoose: (value: string) => void;
}

export function Choices({ choices, right, chosen, answered, onChoose }: Props) {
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
    <div className="choices">
      {choices.map((c, k) => {
        const cls = answered && c === right ? 'choice ok' : answered && c === chosen ? 'choice bad' : 'choice';
        return (
          <button key={c} className={cls} disabled={answered} onClick={() => onChoose(c)}>
            <kbd>{k + 1}</kbd><span>{c}</span>
          </button>
        );
      })}
    </div>
  );
}
