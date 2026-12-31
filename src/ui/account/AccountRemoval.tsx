// Suppression du compte, avec ou sans pseudo : confirmation, puis reconnexion si Firebase l'exige.
import { useState } from 'react';
import { useLanguage } from '../i18n/language';
import { authService } from '../online/firebaseAuth';
import type { AuthAction } from './useAuthAction';

export function AccountRemoval({ action: { busy, error, run } }: { readonly action: AuthAction }) {
  const { engine, t: { online: { account: t } } } = useLanguage();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="card">
      <h2>{t.remove}</h2>
      <p className="muted">{t.removeHelp}</p>
      {error && <p className="alert" role="alert">{engine.errors[error]}</p>}
      {error === 'requires-recent-login' ? (
        <button type="button" className="btn" disabled={busy} onClick={() => run(() => authService.signOut())}>{t.signOutToRetry}</button>
      ) : confirming ? (
        <div className="row">
          <button type="button" className="btn danger" disabled={busy} onClick={() => run(() => authService.deleteAccount())}>{t.removeConfirm}</button>
          <button type="button" className="btn" disabled={busy} onClick={() => setConfirming(false)}>{t.cancel}</button>
        </div>
      ) : (
        <button type="button" className="btn danger" onClick={() => setConfirming(true)}>{t.removeAsk}</button>
      )}
    </div>
  );
}
