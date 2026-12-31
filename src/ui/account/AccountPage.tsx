// Compte connecté : pseudo, déconnexion, suppression du compte.
import { useEffect, useState } from 'react';
import type { Account } from '../../core/online/services';
import { useLanguage } from '../i18n/language';
import { authService } from '../online/firebaseAuth';
import { AccountRemoval } from './AccountRemoval';
import { PseudoForm } from './PseudoForm';
import { useAuthAction } from './useAuthAction';

interface Props {
  readonly account: Account & { readonly pseudo: string };
}

export function AccountPage({ account }: Props) {
  const { t: { online: { account: t } } } = useLanguage();
  const action = useAuthAction();
  /** `null` tant que le serveur n'a pas répondu (ou hors ligne). */
  const [canRename, setCanRename] = useState<boolean | null>(null);
  const [renaming, setRenaming] = useState(false);

  useEffect(() => {
    let active = true;
    void authService.canChangePseudo().then((r) => {
      if (active && r.ok) setCanRename(r.value);
    });
    return () => {
      active = false;
    };
  }, [account.uid]);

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
            <button type="button" className="btn" disabled={action.busy} onClick={() => action.run(() => authService.signOut())}>
              {t.signOut}
            </button>
          </div>
        )}
      </div>
      <AccountRemoval action={action} />
    </>
  );
}
