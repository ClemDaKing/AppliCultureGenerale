// État du compte pour l'interface. Firebase n'est chargé au démarrage
// que si un compte était connecté sur cet appareil (repère `ecolier:compte`).
import { useCallback, useEffect, useState } from 'react';
import type { Account } from '../../core/online/services';
import { authService } from './firebaseAuth';

export type AccountState =
  | { readonly status: 'unknown' }
  | { readonly status: 'out' }
  | { readonly status: 'in'; readonly account: Account };

const FLAG = 'ecolier:compte';

function hasFlag(): boolean {
  try {
    return localStorage.getItem(FLAG) === '1';
  } catch {
    return false;
  }
}

function setFlag(on: boolean): void {
  try {
    if (on) localStorage.setItem(FLAG, '1');
    else localStorage.removeItem(FLAG);
  } catch {
    // Sans stockage, Firebase sera chargé seulement à la demande.
  }
}

export function useAccount(): { readonly state: AccountState; readonly connect: () => void } {
  const [watching, setWatching] = useState(hasFlag);
  const [state, setState] = useState<AccountState>(() => (hasFlag() ? { status: 'unknown' } : { status: 'out' }));

  useEffect(() => {
    if (!watching) return;
    return authService.onChange((account) => {
      setFlag(account !== null);
      setState(account ? { status: 'in', account } : { status: 'out' });
    });
  }, [watching]);

  /** Commence à suivre le compte (charge Firebase) : appelé à l'ouverture de l'écran de connexion. */
  const connect = useCallback(() => setWatching(true), []);
  return { state, connect };
}
