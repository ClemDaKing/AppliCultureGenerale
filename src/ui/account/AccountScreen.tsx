// Écran « Compte » : connexion, premier pseudo, ou gestion du compte selon l'état.
import { useEffect } from 'react';
import type { AccountState } from '../online/useAccount';
import { AccountPage } from './AccountPage';
import { PseudoForm } from './PseudoForm';
import { SignIn } from './SignIn';

interface Props {
  readonly state: AccountState;
  readonly connect: () => void;
  readonly onPrivacy: () => void;
  readonly onHome: () => void;
}

export function AccountScreen({ state, connect, onPrivacy, onHome }: Props) {
  useEffect(connect, [connect]);
  const account = state.status === 'in' ? state.account : null;

  return (
    <section className="account">
      <div className="row between">
        <h1>Compte</h1>
        <button type="button" className="btn" onClick={onHome}>Accueil</button>
      </div>
      {state.status === 'unknown' && <p className="muted" role="status">Chargement…</p>}
      {state.status === 'out' && <SignIn onPrivacy={onPrivacy} />}
      {account && account.pseudo === null && (
        <div className="card">
          <h2>Choisissez votre pseudo</h2>
          <p className="muted">C’est le nom qui apparaîtra dans les classements. Vous pourrez le changer plus tard.</p>
          <PseudoForm initial="" submitLabel="Valider" />
        </div>
      )}
      {account && account.pseudo !== null && <AccountPage account={{ ...account, pseudo: account.pseudo }} />}
      <p className="small">
        <button type="button" className="linkbtn" onClick={onPrivacy}>Confidentialité et mentions légales</button>
      </p>
    </section>
  );
}
