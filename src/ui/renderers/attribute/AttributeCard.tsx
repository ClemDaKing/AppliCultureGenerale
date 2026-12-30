// Révision des attributs : fiche à retourner, réponse par réponse, avec navigation dans la liste.
import { useState } from 'react';
import type { AttributeQuizTheme } from '../../../core/types';
import { useLanguage } from '../../i18n/language';
import type { Selection } from '../geo/GeoReviewMap';

export interface AttributeCardProps {
  readonly theme: AttributeQuizTheme;
  readonly selection: Selection | null;
  readonly onPick: (id: string) => void;
}

export function AttributeCard({ theme, selection, onPick }: AttributeCardProps) {
  const { review: t } = useLanguage().t;
  const items = theme.items;
  const found = selection ? items.findIndex((it) => it.id === selection.id) : -1;
  const index = Math.max(found, 0);
  const it = items[index];
  if (!it) return null;
  const go = (step: number) => {
    const next = items[(index + step + items.length) % items.length];
    if (next) onPick(next.id);
  };
  return (
    <div className="attrcard">
      <span className="label">{t.card(index + 1, items.length)}</span>
      <h3 className={theme.heading(it).length > 40 ? 'long' : undefined}>{theme.heading(it)}</h3>
      <Answers key={it.id} theme={theme} id={it.id} />
      <div className="attrnav">
        <button className="btn" onClick={() => go(-1)}>{t.previous}</button>
        <button className="btn" onClick={() => go(1)}>{t.next}</button>
      </div>
    </div>
  );
}

/** Attributs cachés, révélés un par un (remis à zéro à chaque fiche grâce à la `key`). */
function Answers({ theme, id }: { readonly theme: AttributeQuizTheme; readonly id: string }) {
  const { review: t } = useLanguage().t;
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  const it = theme.items.find((x) => x.id === id);
  if (!it) return null;
  return (
    <dl>
      {theme.fields.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>
            {shown.has(f.label)
              ? <b>{f.value(it)}</b>
              : <button className="reveal" onClick={() => setShown(new Set([...shown, f.label]))}>{t.reveal}</button>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Fiche d'exemple pour la grande carte de mode de l'accueil. */
export function AttributeSample({ theme }: { readonly theme: AttributeQuizTheme }) {
  const it = theme.items.find((x) => x.id === 'fr') ?? theme.items[0];
  if (!it) return null;
  return (
    <>
      <p className="attrhead" aria-hidden="true">{theme.heading(it)}</p>
      <dl className="attrsample" aria-hidden="true">
        {theme.fields.map((f) => (
          <div key={f.label}><dt>{f.label}</dt><dd>{f.value(it)}</dd></div>
        ))}
      </dl>
    </>
  );
}
