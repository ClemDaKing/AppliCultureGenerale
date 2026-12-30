// Écran « Compte » : connexion, premier pseudo, ou gestion du compte selon l'état.
import { useEffect } from 'react';
import { useLanguage } from '../i18n/language';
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
  const { online } = useLanguage().t;
  const t = online.account;
  useEffect(connect, [connect]);
  const account = state.status === 'in' ? state.account : null;

  return (
    <section className="account">
      <button type="button" className="btn back" onClick={onHome}>{online.home}</button>
      <h1>{t.title}</h1>
      {state.status === 'unknown' && <p className="muted" role="status">{online.loading}</p>}
      {state.status === 'out' && <SignIn onPrivacy={onPrivacy} />}
      {account && account.pseudo === null && (
        <div className="card">
          <h2>{t.firstPseudo}</h2>
          <p className="muted">{t.firstPseudoHelp}</p>
          <PseudoForm initial="" submitLabel={t.submit} />
        </div>
      )}
      {account && account.pseudo !== null && <AccountPage account={{ ...account, pseudo: account.pseudo }} />}
      <p className="small">
        <button type="button" className="linkbtn" onClick={onPrivacy}>{t.privacy}</button>
      </p>
    </section>
  );
}
