// Choix ou changement du pseudo public, vérifié pendant la saisie.
import { useState, type FormEvent } from 'react';
import { checkPseudo, pseudoMessage, PSEUDO_MAX } from '../../core/online/pseudo';
import { onlineErrorMessage, type OnlineError } from '../../core/online/services';
import { authService } from '../online/firebaseAuth';

interface Props {
  readonly initial: string;
  readonly submitLabel: string;
  readonly onDone?: () => void;
}

export function PseudoForm({ initial, submitLabel, onDone }: Props) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<OnlineError | null>(null);
  const check = checkPseudo(value);
  const problem = value.trim() !== '' && !check.ok ? pseudoMessage(check.problem) : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!check.ok) return;
    setBusy(true);
    setError(null);
    const r = await authService.setPseudo(check.pseudo);
    setBusy(false);
    if (r.ok) onDone?.();
    else setError(r.error);
  };

  return (
    <form className="fields" onSubmit={(e) => void submit(e)}>
      <label className="field">
        Pseudo
        <input
          value={value}
          maxLength={PSEUDO_MAX + 5}
          autoComplete="nickname"
          spellCheck={false}
          aria-invalid={problem !== null}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
        />
        <small className={problem ? 'bad' : 'muted'}>{problem ?? 'Visible de tous dans les classements. Ni e-mail ni nom réel. Définitif dès votre premier résultat classé.'}</small>
      </label>
      {error && <p className="alert" role="alert">{onlineErrorMessage(error)}</p>}
      <button type="submit" className="btn primary" disabled={busy || !check.ok || check.pseudo === initial}>
        {submitLabel}
      </button>
    </form>
  );
}
