// Thème « Os du corps » (typologie geo-map) : le squelette humain sert de carte, chaque os est une zone.
import data from '../../data/themes/os.json';
import { BODY_MAP } from '../geo';
import { acceptedNames, translated } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import { canonFor } from '../normalize';
import type { BoneItem, GeoMapTheme, QuestionKind, Subject, TextAnswer } from '../types';

export const BONES: readonly BoneItem[] = data.map((b) => ({ kind: 'os', ...b }));

function bonesOf({ locale, names }: LocalePack): readonly BoneItem[] {
  if (!names) return BONES;
  return BONES.map((b) => {
    const t = translated(names.bones, b.id, 'os');
    return { ...b, nom: t.nom, desc: t.desc, alt: acceptedNames(locale, t.nom, t.alt, [b.nom, ...b.alt]) };
  });
}

const text = (t: string): Subject => ({ kind: 'text', text: t });

export const makeOs = perPack((pack: LocalePack): GeoMapTheme<BoneItem> => {
  const { questions: q, help, modes, review, ...t } = pack.texts.os;
  const items = bonesOf(pack);
  const nameAnswer: TextAnswer<BoneItem> = {
    kind: 'text', exact: false, placeholder: t.bonePlaceholder,
    right: (b) => b.nom, alt: (b) => b.alt, pool: () => items.map((b) => b.nom),
  };

  const kinds: Readonly<Record<string, QuestionKind<BoneItem>>> = {
    osmap: { label: q.osmap, map: 'show', help: help.osmap, answer: { kind: 'click' }, subject: (b) => text(b.nom) },
    osnom: { label: q.osnom, map: 'lit', help: help.osnom, subject: () => ({ kind: 'none' }), answer: nameAnswer },
    osdesc: { label: q.osdesc, map: 'none', help: '', subject: (b) => text(b.desc), answer: nameAnswer },
  };

  return {
    typology: 'geo-map',
    locale: pack.locale,
    map: { ...BODY_MAP, whole: t.whole },
    layer: { kind: 'area' },
    mapLabel: t.mapLabel,
    credit: t.credit,
    id: 'os',
    title: t.title,
    tab: t.tab,
    category: 'sciences',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count'],
    modes: [
      { id: 'oscarte', title: modes.oscarte.title, kinds: ['osmap'], desc: modes.oscarte.desc, big: true },
      { id: 'osnom', title: modes.osnom.title, kinds: ['osnom'], desc: modes.osnom.desc },
      { id: 'osdesc', title: modes.osdesc.title, kinds: ['osdesc'], example: [text(modes.osdesc.example[0]), text(modes.osdesc.example[1])] },
      { id: 'osmelange', title: modes.osmelange.title, kinds: ['osmap', 'osnom', 'osdesc'], desc: modes.osmelange.desc },
    ],
    pool: () => items,
    fiche: (b) => ({ kind: 'attributes', title: b.nom, rows: [{ label: t.inShort, value: b.desc }] }),
    pickedName: (b) => b.nom,
    hoverLabel: (b) => b.nom,
    review: {
      title: review.title,
      placeholder: review.placeholder,
      cardDesc: review.cardDesc(items.length),
      columns: [review.column, t.inShort],
      hint: review.hint,
      cells: (b) => [
        { text: b.nom, style: 'strong' },
        { text: b.desc, style: 'plain' },
      ],
      searchKey: (b) => [b.nom, ...b.alt, b.desc].map(canonFor(pack.locale)).join(' '),
    },
  };
});

export const os = makeOs(FR);
