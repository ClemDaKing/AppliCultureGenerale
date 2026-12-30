// Connexion : Google, ou e-mail et mot de passe (connexion, création de compte, mot de passe oublié).
import { useState, type FormEvent } from 'react';
import type { OnlineError, Outcome } from '../../core/online/services';
import { Rich } from '../i18n/Rich';
import { useLanguage } from '../i18n/language';
import { authService, PASSWORD_MIN } from '../online/firebaseAuth';

type Step = 'signin' | 'signup' | 'reset';

interface Props {
  readonly onPrivacy: () => void;
}

export function SignIn({ onPrivacy }: Props) {
  const { engine, t: { online: { signIn: t } } } = useLanguage();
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
      <h2>{t.titles[step]}</h2>
      <p className="muted">{t.intro}</p>
      {step !== 'reset' && (
        <>
          <button type="button" className="btn" disabled={busy} onClick={() => void run(() => authService.signInWithGoogle())}>
            {t.google}
          </button>
          <p className="sep">{t.or}</p>
        </>
      )}
      <form className="fields" onSubmit={(e) => void submit(e)}>
        <label className="field">
          {t.email}
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {step !== 'reset' && (
          <label className="field">
            {t.password}
            <input
              type="password"
              required
              minLength={step === 'signup' ? PASSWORD_MIN : undefined}
              autoComplete={step === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {step === 'signup' && <small className="muted">{t.passwordHelp(PASSWORD_MIN)}</small>}
          </label>
        )}
        {step === 'signup' && (
          <p className="small muted">
            <Rich text={t.age} link={(label) => <button type="button" className="linkbtn" onClick={onPrivacy}>{label}</button>} />
          </p>
        )}
        {error && <p className="alert" role="alert">{engine.errors[error]}</p>}
        {sent && (
          <p className="notice" role="status">
            {t.sent}
          </p>
        )}
        <button type="submit" className="btn primary" disabled={busy}>
          {step === 'reset' ? t.send : t.titles[step]}
        </button>
      </form>
      <div className="row small">
        {step !== 'signin' && <button type="button" className="linkbtn" onClick={() => go('signin')}>{t.haveAccount}</button>}
        {step !== 'signup' && <button type="button" className="linkbtn" onClick={() => go('signup')}>{t.create}</button>}
        {step === 'signin' && <button type="button" className="linkbtn" onClick={() => go('reset')}>{t.forgot}</button>}
      </div>
    </div>
  );
}
