// Fiche descriptive d'un item, et sujet d'une question.
import { assertNever } from '../core/assertNever';
import type { Fiche as FicheData, Subject } from '../core/types';
import { Plate } from './Plate';

export function Fiche({ fiche }: { readonly fiche: FicheData }) {
  switch (fiche.kind) {
    case 'dep':
      return (
        <div className="fiche">
          <Plate num={fiche.num} />
          <span><b>{fiche.nom}</b> · préfecture : <b>{fiche.pref}</b></span>
        </div>
      );
    case 'riv':
      return (
        <div className="fiche">
          <span className={fiche.fleuve ? 'tag' : 'tag riviere'}>{fiche.fleuve ? 'fleuve' : 'rivière'}</span>
          <span><b>{fiche.title}</b> se jette dans <b>{fiche.dest}</b>{fiche.note ? ` (${fiche.note})` : ''}.</span>
        </div>
      );
    default:
      return assertNever(fiche);
  }
}

export function SubjectView({ subject }: { readonly subject: Subject }) {
  switch (subject.kind) {
    case 'text':
      return subject.text;
    case 'plate':
      return <Plate num={subject.num} />;
    case 'none':
      return null;
    default:
      return assertNever(subject);
  }
}
