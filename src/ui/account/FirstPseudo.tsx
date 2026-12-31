// Compte sans pseudo (tout juste créé, ou suppression interrompue) : en choisir un, se déconnecter ou tout supprimer.
import { useLanguage } from '../i18n/language';
import { authService } from '../online/firebaseAuth';
import { AccountRemoval } from './AccountRemoval';
import { PseudoForm } from './PseudoForm';
import { useAuthAction } from './useAuthAction';

export function FirstPseudo() {
  const t = useLanguage().t.online.account;
  const action = useAuthAction();
  return (
    <>
      <div className="card">
        <h2>{t.firstPseudo}</h2>
        <p className="muted">{t.firstPseudoHelp}</p>
        <PseudoForm initial="" submitLabel={t.submit} />
        <button type="button" className="btn" disabled={action.busy} onClick={() => action.run(() => authService.signOut())}>{t.signOut}</button>
      </div>
      <AccountRemoval action={action} />
    </>
  );
}
