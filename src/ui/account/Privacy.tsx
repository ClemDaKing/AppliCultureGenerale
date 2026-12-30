// Confidentialité et mentions légales.
import { Rich } from '../i18n/Rich';
import { useLanguage } from '../i18n/language';

const REPO = 'https://github.com/ClemDaKing/AppliCultureGenerale';
const projectLink = (label: string) => <a href={REPO} target="_blank" rel="noreferrer">{label}</a>;

export function Privacy({ onBack }: { readonly onBack: () => void }) {
  const { back, title, sections } = useLanguage().t.privacy;
  return (
    <section className="account privacy">
      <button type="button" className="btn back" onClick={onBack}>{back}</button>
      <h1>{title}</h1>
      {sections.map((s) => (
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
