// Écrans autour du compte : compte, confidentialité, suppression.
import type { AccountState } from '../online/useAccount';
import type { Screen } from '../screens';
import { AccountDeletion } from './AccountDeletion';
import { AccountScreen } from './AccountScreen';
import { Privacy } from './Privacy';

interface Props {
  readonly view: Screen['view'];
  readonly state: AccountState;
  readonly connect: () => void;
  readonly open: (screen: Screen) => void;
  readonly onBack: () => void;
  readonly onHome: () => void;
}

export function AccountViews({ view, state, connect, open, onBack, onHome }: Props) {
  if (view === 'account') return <AccountScreen state={state} connect={connect} onPrivacy={() => open({ view: 'privacy', from: 'account' })} onHome={onHome} />;
  if (view === 'privacy') return <Privacy onBack={onBack} />;
  if (view === 'deletion') return <AccountDeletion onAccount={() => open({ view: 'account' })} onBack={onBack} />;
  return null;
}
