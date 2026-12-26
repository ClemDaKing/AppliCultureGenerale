// Fiche descriptive d'un item, et sujet d'une question.
import { assertNever } from '../core/assertNever';
import type { Fiche as FicheData, Subject } from '../core/types';
import { Flag } from './Flag';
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
    case 'country':
      return (
        <div className="fiche">
          <Flag code={fiche.code} label={`Drapeau : ${fiche.nom}`} />
          <span><b>{fiche.nom}</b> · {fiche.continent}</span>
        </div>
      );
    case 'attributes':
      return (
        <div className="fiche">
          <span>
            <b>{fiche.title}</b>
            {fiche.rows.map((r) => <span key={r.label}>{` · ${r.keepCase ? r.label : r.label.toLowerCase()} : `}<b>{r.value}</b></span>)}
          </span>
        </div>
      );
    case 'qa':
      return (
        <div className="fiche qa">
          <span>Réponse : <b>{fiche.reponse}</b>. {fiche.explication}</span>
        </div>
      );
    case 'leader':
      return (
        <div className="fiche">
          <span className="tag">{fiche.tag}</span>
          <span><b>{fiche.nom}</b>{fiche.details.map((d) => ` · ${d}`).join('')}</span>
        </div>
      );
    case 'element':
      return (
        <div className="fiche">
          <span className={`elt fam-${fiche.famille}`}><small>{fiche.z}</small><b>{fiche.symbole}</b></span>
          <span><b>{fiche.nom}</b> · {fiche.familleLabel}</span>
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
    case 'flag':
      return <Flag code={subject.code} label="Drapeau à identifier" />;
    case 'none':
      return null;
    default:
      return assertNever(subject);
  }
}
