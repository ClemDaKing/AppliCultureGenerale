// Compte connecté : pseudo, déconnexion, suppression du compte.
import { useEffect, useState } from 'react';
import type { Account, OnlineError, Outcome } from '../../core/online/services';
import { useLanguage } from '../i18n/language';
import { authService } from '../online/firebaseAuth';
import { PseudoForm } from './PseudoForm';

interface Props {
  readonly account: Account & { readonly pseudo: string };
}

export function AccountPage({ account }: Props) {
  const { engine, t: { online: { account: t } } } = useLanguage();
  /** `null` tant que le serveur n'a pas répondu (ou hors ligne). */
  const [canRename, setCanRename] = useState<boolean | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<OnlineError | null>(null);

  useEffect(() => {
    let active = true;
    void authService.canChangePseudo().then((r) => {
      if (active && r.ok) setCanRename(r.value);
    });
    return () => {
      active = false;
    };
  }, [account.uid]);

  const run = async (call: () => Promise<Outcome>) => {
    setBusy(true);
    setError(null);
    const r = await call();
    setBusy(false);
    if (!r.ok) setError(r.error);
  };

  return (
    <>
      <div className="card">
        <p className="label">{t.signedIn}</p>
        <h2>{account.pseudo}</h2>
        {account.email && <p className="muted small">{t.emailNote(account.email)}</p>}
        {canRename === true && !renaming && <p className="muted small">{t.renamable}</p>}
        {canRename === false && (
          <p className="muted small">{t.locked}</p>
        )}
        {renaming ? (
          <PseudoForm initial={account.pseudo} submitLabel={t.rename} onDone={() => setRenaming(false)} />
        ) : (
          <div className="row">
            {canRename === true && (
              <button type="button" className="btn" onClick={() => setRenaming(true)}>{t.rename}</button>
            )}
            <button type="button" className="btn" disabled={busy} onClick={() => void run(() => authService.signOut())}>
              {t.signOut}
            </button>
          </div>
        )}
      </div>
      <div className="card">
        <h2>{t.remove}</h2>
        <p className="muted">{t.removeHelp}</p>
        {error === 'requires-recent-login' ? (
          <>
            <p className="alert" role="alert">{engine.errors[error]}</p>
            <button type="button" className="btn" disabled={busy} onClick={() => void run(() => authService.signOut())}>
              {t.signOutToRetry}
            </button>
          </>
        ) : (
          <>
            {error && <p className="alert" role="alert">{engine.errors[error]}</p>}
            {confirming ? (
              <div className="row">
                <button type="button" className="btn danger" disabled={busy} onClick={() => void run(() => authService.deleteAccount())}>
                  {t.removeConfirm}
                </button>
                <button type="button" className="btn" disabled={busy} onClick={() => setConfirming(false)}>{t.cancel}</button>
              </div>
            ) : (
              <button type="button" className="btn danger" onClick={() => setConfirming(true)}>{t.removeAsk}</button>
            )}
          </>
        )}
      </div>
    </>
  );
}
