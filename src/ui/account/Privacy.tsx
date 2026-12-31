// Confidentialité et mentions légales.
import { useLanguage } from '../i18n/language';
import { TextPage } from './TextPage';

export function Privacy({ onBack }: { readonly onBack: () => void }) {
  return <TextPage texts={useLanguage().t.privacy} onBack={onBack} />;
}
