// Rendu d'une phrase dont des morceaux sont en gras ou cliquables.
import { Fragment, type ReactNode } from 'react';
import type { RichText } from '../../core/i18n/rich';

export function Rich({ text, link }: { readonly text: RichText; readonly link?: (label: string) => ReactNode }) {
  return text.map((part, i) => {
    if (typeof part === 'string') return <Fragment key={i}>{part}</Fragment>;
    if ('strong' in part) return <b key={i}>{part.strong}</b>;
    if ('email' in part) return <a key={i} href={`mailto:${part.email}`}>{part.email}</a>;
    return <Fragment key={i}>{link ? link(part.link) : part.link}</Fragment>;
  });
}
