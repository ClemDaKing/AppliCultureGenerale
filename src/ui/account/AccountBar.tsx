// Barre du haut de l'accueil : tous les classements, et le compte.
import type { AccountState } from '../online/useAccount';

interface Props {
  readonly state: AccountState;
  readonly onOpen: () => void;
  readonly onBoards: () => void;
}

export function AccountBar({ state, onOpen, onBoards }: Props) {
  const label =
    state.status === 'in' ? state.account.pseudo ?? 'Choisir un pseudo' : state.status === 'unknown' ? 'Compte…' : 'Se connecter';
  return (
    <div className="accountbar">
      <button type="button" className="btn small" onClick={onBoards}>Classements</button>
      <button type="button" className="btn small" onClick={onOpen} aria-label={state.status === 'in' ? `Mon compte : ${label}` : undefined}>
        {state.status === 'in' && <span aria-hidden="true">●&nbsp;</span>}
        {label}
      </button>
    </div>
  );
}
