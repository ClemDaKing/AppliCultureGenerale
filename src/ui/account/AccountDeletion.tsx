// Mode d'emploi de la suppression du compte, lisible sans être connecté (adresse donnée à Google Play).
import { useLanguage } from '../i18n/language';
import { TextPage } from './TextPage';

interface Props {
  readonly onAccount: () => void;
  readonly onBack: () => void;
}

export function AccountDeletion({ onAccount, onBack }: Props) {
  const texts = useLanguage().t.deletion;
  return (
    <TextPage texts={texts} onBack={onBack}>
      <div className="row">
        <button type="button" className="btn primary" onClick={onAccount}>{texts.open}</button>
      </div>
    </TextPage>
  );
}
