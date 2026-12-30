// Fiche descriptive d'un item, et sujet d'une question.
import { assertNever } from '../core/assertNever';
import type { Fiche as FicheData, Subject } from '../core/types';
import { Flag } from './Flag';
import { Rich } from './i18n/Rich';
import { useLanguage } from './i18n/language';
import { Plate } from './Plate';

export function Fiche({ fiche }: { readonly fiche: FicheData }) {
  const { pack, t: { fiche: t } } = useLanguage();
  switch (fiche.kind) {
    // Thème français seulement, comme « qa ».
    case 'dep':
      return (
        <div className="fiche">
          <Plate num={fiche.num} />
          <span><b>{fiche.nom}</b> · préfecture : <b>{fiche.pref}</b></span>
        </div>
      );
    case 'riv': {
      const { types } = pack.texts.fleuvesUs;
      return (
        <div className="fiche">
          <span className={fiche.fleuve ? 'tag' : 'tag riviere'}>{fiche.fleuve ? types.sea : types.river}</span>
          <span><Rich text={t.flowsInto(fiche.title, fiche.dest, fiche.note)} /></span>
        </div>
      );
    }
    case 'country':
      return (
        <div className="fiche">
          <Flag code={fiche.code} label={t.flag(fiche.nom)} />
          <span><b>{fiche.nom}</b> · {fiche.continent}</span>
        </div>
      );
    case 'attributes':
      return (
        <div className="fiche">
          <span>
            <b>{fiche.title}</b>
            {fiche.rows.map((r) => <span key={r.label}>{` · ${t.field(r.label, r.keepCase === true)}`}<b>{r.value}</b></span>)}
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
  const { quiz } = useLanguage().t;
  switch (subject.kind) {
    case 'text':
      return subject.text;
    case 'plate':
      return <Plate num={subject.num} />;
    case 'flag':
      return <Flag code={subject.code} label={quiz.unknownFlag} />;
    case 'none':
      return null;
    default:
      return assertNever(subject);
  }
}
