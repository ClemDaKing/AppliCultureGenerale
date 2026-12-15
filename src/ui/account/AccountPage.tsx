// Compte connecté : pseudo, déconnexion, suppression du compte.
import { useState } from 'react';
import { onlineErrorMessage, type Account, type OnlineError, type Outcome } from '../../core/online/services';
import { authService } from '../online/firebaseAuth';
import { PseudoForm } from './PseudoForm';

interface Props {
  readonly account: Account & { readonly pseudo: string };
}

export function AccountPage({ account }: Props) {
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<OnlineError | null>(null);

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
        <p className="label">Connecté</p>
        <h2>{account.pseudo}</h2>
        {account.email && <p className="muted small">{account.email} (jamais affiché aux autres joueurs)</p>}
        {renaming ? (
          <PseudoForm initial={account.pseudo} submitLabel="Changer de pseudo" onDone={() => setRenaming(false)} />
        ) : (
          <div className="row">
            <button type="button" className="btn" onClick={() => setRenaming(true)}>Changer de pseudo</button>
            <button type="button" className="btn" disabled={busy} onClick={() => void run(() => authService.signOut())}>
              Se déconnecter
            </button>
          </div>
        )}
      </div>
      <div className="card">
        <h2>Supprimer mon compte</h2>
        <p className="muted">Vos résultats, votre pseudo et votre compte sont effacés aussitôt et définitivement. Vos records sur cet appareil sont gardés.</p>
        {error === 'requires-recent-login' ? (
          <>
            <p className="alert" role="alert">{onlineErrorMessage(error)}</p>
            <button type="button" className="btn" disabled={busy} onClick={() => void run(() => authService.signOut())}>
              Se déconnecter pour se reconnecter
            </button>
          </>
        ) : (
          <>
            {error && <p className="alert" role="alert">{onlineErrorMessage(error)}</p>}
            {confirming ? (
              <div className="row">
                <button type="button" className="btn danger" disabled={busy} onClick={() => void run(() => authService.deleteAccount())}>
                  Oui, tout supprimer
                </button>
                <button type="button" className="btn" disabled={busy} onClick={() => setConfirming(false)}>Annuler</button>
              </div>
            ) : (
              <button type="button" className="btn danger" onClick={() => setConfirming(true)}>Supprimer mon compte…</button>
            )}
          </>
        )}
      </div>
    </>
  );
}
