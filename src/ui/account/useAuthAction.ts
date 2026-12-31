// Action sur le compte (déconnexion, suppression) : en cours, puis erreur éventuelle.
import { useState } from 'react';
import type { OnlineError, Outcome } from '../../core/online/services';

export interface AuthAction {
  readonly busy: boolean;
  readonly error: OnlineError | null;
  readonly run: (call: () => Promise<Outcome>) => void;
}

export function useAuthAction(): AuthAction {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<OnlineError | null>(null);
  const start = async (call: () => Promise<Outcome>) => {
    setBusy(true);
    setError(null);
    const r = await call();
    setBusy(false);
    if (!r.ok) setError(r.error);
  };
  return { busy, error, run: (call) => void start(call) };
}
