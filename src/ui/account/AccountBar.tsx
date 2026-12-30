// Barre du haut de l'accueil : la langue, tous les classements, et le compte.
import { LanguagePicker } from '../i18n/LanguagePicker';
import { useLanguage } from '../i18n/language';
import type { AccountState } from '../online/useAccount';

interface Props {
  readonly state: AccountState;
  readonly onOpen: () => void;
  readonly onBoards: () => void;
}

export function AccountBar({ state, onOpen, onBoards }: Props) {
  const t = useLanguage().t.online.bar;
  const label = state.status === 'in' ? state.account.pseudo ?? t.choosePseudo : state.status === 'unknown' ? t.unknown : t.signIn;
  return (
    <div className="accountbar">
      <LanguagePicker />
      <button type="button" className="btn small" onClick={onBoards}>{t.boards}</button>
      <button type="button" className="btn small" onClick={onOpen} aria-label={state.status === 'in' ? t.mine(label) : undefined}>
        {state.status === 'in' && <span aria-hidden="true">●&nbsp;</span>}
        {label}
      </button>
    </div>
  );
}
