// Connexion : Google, ou e-mail et mot de passe (connexion, création de compte, mot de passe oublié).
import { useState, type FormEvent } from 'react';
import { onlineErrorMessage, type OnlineError, type Outcome } from '../../core/online/services';
import { authService, PASSWORD_MIN } from '../online/firebaseAuth';

type Step = 'signin' | 'signup' | 'reset';

const TITLES: Readonly<Record<Step, string>> = {
  signin: 'Se connecter',
  signup: 'Créer un compte',
  reset: 'Mot de passe oublié',
};

interface Props {
  readonly onPrivacy: () => void;
}

export function SignIn({ onPrivacy }: Props) {
  const [step, setStep] = useState<Step>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<OnlineError | null>(null);
  const [sent, setSent] = useState(false);

  const run = async (call: () => Promise<Outcome>) => {
    setBusy(true);
    setError(null);
    const r = await call();
    setBusy(false);
    if (!r.ok) setError(r.error);
    return r.ok;
  };

  const go = (s: Step) => {
    setStep(s);
    setError(null);
    setSent(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step === 'reset') setSent(await run(() => authService.resetPassword(email)));
    else if (step === 'signup') await run(() => authService.signUp(email, password));
    else await run(() => authService.signIn(email, password));
  };

  return (
    <div className="card">
      <h2>{TITLES[step]}</h2>
      <p className="muted">Un compte sert seulement à figurer dans les classements. Tout le jeu reste accessible sans compte.</p>
      {step !== 'reset' && (
        <>
          <button type="button" className="btn" disabled={busy} onClick={() => void run(() => authService.signInWithGoogle())}>
            Continuer avec Google
          </button>
          <p className="sep">ou avec votre e-mail</p>
        </>
      )}
      <form className="fields" onSubmit={(e) => void submit(e)}>
        <label className="field">
          E-mail
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {step !== 'reset' && (
          <label className="field">
            Mot de passe
            <input
              type="password"
              required
              minLength={step === 'signup' ? PASSWORD_MIN : undefined}
              autoComplete={step === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {step === 'signup' && <small className="muted">{PASSWORD_MIN} caractères au moins.</small>}
          </label>
        )}
        {step === 'signup' && (
          <p className="small muted">
            Réservé aux personnes de 15 ans et plus. Voir{' '}
            <button type="button" className="linkbtn" onClick={onPrivacy}>
              Confidentialité
            </button>
            .
          </p>
        )}
        {error && <p className="alert" role="alert">{onlineErrorMessage(error)}</p>}
        {sent && (
          <p className="notice" role="status">
            Si un compte existe pour cette adresse, un e-mail vient d’être envoyé pour choisir un nouveau mot de passe.
          </p>
        )}
        <button type="submit" className="btn primary" disabled={busy}>
          {step === 'reset' ? 'Envoyer l’e-mail' : TITLES[step]}
        </button>
      </form>
      <div className="row small">
        {step !== 'signin' && <button type="button" className="linkbtn" onClick={() => go('signin')}>J’ai déjà un compte</button>}
        {step !== 'signup' && <button type="button" className="linkbtn" onClick={() => go('signup')}>Créer un compte</button>}
        {step === 'signin' && <button type="button" className="linkbtn" onClick={() => go('reset')}>Mot de passe oublié ?</button>}
      </div>
    </div>
  );
}
