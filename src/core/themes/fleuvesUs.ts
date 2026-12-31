// Thème « Fleuves américains » (geo-map, couche de lignes sur la carte des États-Unis) :
// où ils coulent et où ils se jettent. Même mécanique que les fleuves de France.
import data from '../../data/themes/fleuves-us.json';
import { USA_MAP } from '../geo';
import { acceptedNames, translated } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import { canonFor, capitalize } from '../normalize';
import type { GeoMapTheme, QuestionKind, RivItem, Subject } from '../types';

interface Sea {
  readonly label: string;
  readonly alt: readonly string[];
}
type Seas = Readonly<Record<string, Sea>>;
const SEAS: Seas = data.seas;

export const US_RIVERS: readonly RivItem[] = data.rivers.map((r) => ({
  kind: 'riv',
  id: r.key,
  key: r.key,
  nom: r.nom,
  art: r.art,
  label: r.art + r.nom,
  dest: r.dest,
  note: r.note,
  big: data.grands.includes(r.key),
  fleuve: r.dest in SEAS,
}));

/** Nom français sans son article : « golfe du Mexique ». Hors du français, `canon` ne le retire pas. */
const bare = (label: string) => label.replace(/^(le |la |l')/, '');

/** Là où se jette un cours d'eau : « le Mississippi », « le golfe du Mexique »… */
function destinations(rivers: readonly RivItem[], seas: Seas): (r: RivItem) => string {
  const byKey = new Map(rivers.map((r) => [r.key, r]));
  return (r) => {
    const label = seas[r.dest]?.label ?? byKey.get(r.dest)?.label;
    if (label === undefined) throw new Error(`Destination inconnue : ${r.dest}`);
    return label;
  };
}
export const usDestLabel = destinations(US_RIVERS, SEAS);

function riversOf({ names }: LocalePack): readonly RivItem[] {
  if (!names) return US_RIVERS;
  return US_RIVERS.map((r) => {
    const t = translated(names.rivers, r.key, 'cours d’eau');
    return { ...r, nom: t.nom, art: '', label: t.label, note: t.note };
  });
}

function seasOf({ locale, names }: LocalePack): Seas {
  if (!names) return SEAS;
  return Object.fromEntries(Object.entries(SEAS).map(([key, s]) => {
    const t = translated(names.seas, key, 'mer');
    return [key, { label: t.label, alt: acceptedNames(locale, t.label, t.alt, [bare(s.label), s.label, ...s.alt]) }];
  }));
}

/** Petites rivières dessous, grands fleuves dessus. */
const DRAW_ORDER = [...US_RIVERS].sort((a, b) => Number(a.fleuve) - Number(b.fleuve) || Number(a.big) - Number(b.big));

const text = (t: string): Subject => ({ kind: 'text', text: t });

export const makeFleuvesUs = perPack((pack: LocalePack): GeoMapTheme<RivItem> => {
  const { questions: q, help, modes, types, review, ...t } = pack.texts.fleuvesUs;
  const items = riversOf(pack);
  const seas = seasOf(pack);
  const dest = destinations(items, seas);
  /** Noms acceptés en plus du nom complet : le nom seul et, hors du français, le nom français. */
  const riverAlt = (key: string): readonly string[] => {
    const it = items.find((x) => x.key === key);
    const french = US_RIVERS.find((x) => x.key === key);
    if (!pack.names || !it || !french) return [];
    return acceptedNames(pack.locale, it.label, [it.nom, ...(pack.names.rivers[key]?.alt ?? [])], [french.nom, french.label]);
  };

  /** Là où se jettent les affluents. L'Ohio en fait partie : à sa propre question, un autre grand affluent le remplace. */
  const riverDests = (r: RivItem): readonly string[] => {
    const tributaries = items.filter((x) => !x.fleuve);
    const other = tributaries.find((x) => x.big && x.key !== r.key);
    return tributaries.flatMap((x) => (x.dest !== r.key ? [dest(x)] : other ? [other.label] : []));
  };

  const kinds: Readonly<Record<string, QuestionKind<RivItem>>> = {
    fumap: { label: q.fumap, map: 'show', help: help.fumap, answer: { kind: 'click' }, subject: (r) => text(r.label) },
    funame: {
      label: q.funame, map: 'lit', help: help.funame,
      subject: () => ({ kind: 'none' }),
      answer: {
        kind: 'text', exact: false, placeholder: t.riverPlaceholder,
        right: (r) => r.label, alt: (r) => riverAlt(r.key), pool: () => items.map((x) => x.label),
      },
    },
    fudest: {
      label: q.fudest, map: 'none', help: '',
      subject: (r) => text(t.flowsInto(capitalize(r.label))),
      answer: {
        kind: 'text', exact: false, placeholder: t.destPlaceholder,
        right: dest,
        alt: (r) => seas[r.dest]?.alt ?? riverAlt(r.dest),
        pool: (r) => (r.fleuve ? Object.values(seas).map((s) => s.label) : riverDests(r)),
      },
    },
  };

  return {
    typology: 'geo-map',
    locale: pack.locale,
    map: { ...USA_MAP, whole: t.whole },
    layer: {
      kind: 'line',
      order: DRAW_ORDER.map((r) => r.key),
      big: new Set(US_RIVERS.filter((r) => r.big).map((r) => r.key)),
      mini: US_RIVERS.filter((r) => r.fleuve || r.big).map((r) => r.key),
    },
    mapLabel: t.mapLabel,
    credit: t.credit,
    id: 'fleuvesus',
    title: t.title,
    tab: t.tab,
    category: 'geo',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count'],
    modes: [
      { id: 'fucarte', title: modes.fucarte.title, kinds: ['fumap'], desc: modes.fucarte.desc, big: true },
      { id: 'funom', title: modes.funom.title, kinds: ['funame'], desc: modes.funom.desc },
      { id: 'fudest', title: modes.fudest.title, kinds: ['fudest'], example: [text(modes.fudest.example[0]), text(modes.fudest.example[1])] },
      { id: 'fumelange', title: modes.fumelange.title, kinds: ['fumap', 'funame', 'fudest'], desc: modes.fumelange.desc },
    ],
    pool: () => items,
    fiche: (r) => ({ kind: 'riv', fleuve: r.fleuve, title: capitalize(r.label), dest: dest(r), note: r.note }),
    pickedName: (r) => r.label,
    hoverLabel: (r) => capitalize(r.label),
    review: {
      title: review.title,
      placeholder: review.placeholder,
      cardDesc: review.cardDesc(items.length),
      columns: [review.columns.river, review.columns.type, review.columns.dest],
      hint: review.hint,
      cells: (r) => [
        { text: r.nom, style: 'strong' },
        { text: r.fleuve ? types.sea : types.river, style: 'plain' },
        { text: dest(r), style: 'plain' },
      ],
      searchKey: (r) => [r.nom, dest(r)].map(canonFor(pack.locale)).join(' '),
    },
  };
});

export const fleuvesUs = makeFleuvesUs(FR);
