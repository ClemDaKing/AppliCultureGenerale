// Page de texte en sections : confidentialité, suppression du compte.
import type { ReactNode } from 'react';
import type { PrivacyTexts } from '../../core/i18n/fr/privacy';
import { Rich } from '../i18n/Rich';

const REPO = 'https://github.com/ClemDaKing/AppliCultureGenerale';
const projectLink = (label: string) => <a href={REPO} target="_blank" rel="noreferrer">{label}</a>;

interface Props {
  readonly texts: PrivacyTexts;
  readonly onBack: () => void;
  readonly children?: ReactNode;
}

export function TextPage({ texts, onBack, children }: Props) {
  return (
    <section className="account privacy">
      <button type="button" className="btn back" onClick={onBack}>{texts.back}</button>
      <h1>{texts.title}</h1>
      {children}
      {texts.sections.map((s) => (
        <div className="card" key={s.title}>
          <h2>{s.title}</h2>
          {s.blocks.map((b, i) =>
            'list' in b
              ? <ul key={i}>{b.list.map((item) => <li key={item}>{item}</li>)}</ul>
              : <p key={i}><Rich text={b.text} link={projectLink} /></p>,
          )}
        </div>
      ))}
    </section>
  );
}
