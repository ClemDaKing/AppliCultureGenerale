// Thème « Tableau périodique » (typologie structured-matrix).
import data from '../../data/themes/elements.json';
import { acceptedNames, translated } from '../i18n/data';
import { FR, perPack, type LocalePack } from '../i18n/pack';
import { canonFor } from '../normalize';
import { PERIODIC_MARKERS, PERIODIC_SIZE, periodicCell } from '../periodic';
import type { ElementItem, Famille, GameOptions, QuestionKind, StructuredMatrixTheme, Subject, TextAnswer } from '../types';

/** Libellés français des familles, dans l'ordre de la légende. */
export const FAMILLES: Readonly<Record<Famille, string>> = FR.texts.tableau.familles;

function toFamille(s: string): Famille {
  const f = (Object.keys(FAMILLES) as Famille[]).find((k) => k === s);
  if (!f) throw new Error(`Famille inconnue : ${s}`);
  return f;
}

export const ELEMENTS: readonly ElementItem[] = data.map((e) => ({
  kind: 'element',
  id: String(e.z),
  z: e.z,
  symbole: e.symbole,
  nom: e.nom,
  famille: toFamille(e.famille),
  alt: e.alt,
}));

function elementsOf({ locale, names }: LocalePack): readonly ElementItem[] {
  if (!names) return ELEMENTS;
  return ELEMENTS.map((e) => {
    const t = translated(names.elements, e.id, 'élément');
    return { ...e, nom: t.nom, alt: acceptedNames(locale, t.nom, t.alt, [e.nom, ...e.alt]) };
  });
}

/** Éléments retenus : les 20 ou 36 premiers, ou tous. */
export function elementPool(opts: GameOptions, items: readonly ElementItem[] = ELEMENTS): readonly ElementItem[] {
  const limit = opts.elements;
  return limit === 'all' ? items : items.filter((e) => e.z <= limit);
}

const text = (t: string): Subject => ({ kind: 'text', text: t });

export const makeTableau = perPack((pack: LocalePack): StructuredMatrixTheme<ElementItem> => {
  const t = pack.texts.tableau;
  const items = elementsOf(pack);
  const family = (e: ElementItem) => t.familles[e.famille];
  const nameAnswer: TextAnswer<ElementItem> = {
    kind: 'text', exact: false, placeholder: t.namePlaceholder,
    right: (e) => e.nom, alt: (e) => e.alt, pool: (_e, o) => elementPool(o, items).map((x) => x.nom),
  };

  const kinds: Readonly<Record<string, QuestionKind<ElementItem>>> = {
    cell: { label: t.questions.cell, map: 'show', help: t.help.cell, answer: { kind: 'click' }, subject: (e) => text(e.nom) },
    mute: { label: t.questions.mute, map: 'lit', help: t.help.mute, subject: () => ({ kind: 'none' }), answer: nameAnswer },
    sym2nom: { label: t.questions.sym2nom, map: 'none', help: '', subject: (e) => text(e.symbole), answer: nameAnswer },
    nom2sym: {
      label: t.questions.nom2sym, map: 'none', help: '',
      subject: (e) => text(e.nom),
      answer: {
        kind: 'text', exact: true, placeholder: t.symbolPlaceholder, right: (e) => e.symbole, alt: () => [],
        pool: (_e, o) => elementPool(o, items).map((x) => x.symbole),
      },
    },
    z2nom: { label: t.questions.z2nom, map: 'none', help: '', subject: (e) => text(String(e.z)), answer: nameAnswer },
  };

  return {
    typology: 'structured-matrix',
    locale: pack.locale,
    id: 'tableau',
    title: t.title,
    tab: t.title,
    category: 'sciences',
    intro: t.intro(items.length),
    items,
    kinds,
    settings: ['count', 'elements'],
    size: PERIODIC_SIZE,
    markers: PERIODIC_MARKERS,
    modes: [
      { id: 'tcase', title: t.modes.tcase.title, kinds: ['cell'], desc: t.modes.tcase.desc, big: true },
      { id: 'tmuet', title: t.modes.tmuet.title, kinds: ['mute'], desc: t.modes.tmuet.desc },
      { id: 'tsym2nom', title: t.modes.tsym2nom, kinds: ['sym2nom'], example: [text('Fe'), text(t.iron)] },
      { id: 'tnom2sym', title: t.modes.tnom2sym, kinds: ['nom2sym'], example: [text(t.iron), text('Fe')] },
      { id: 'tz2nom', title: t.modes.tz2nom, kinds: ['z2nom'], example: [text('26'), text(t.iron)] },
      { id: 'tmelange', title: t.modes.tmelange.title, kinds: ['cell', 'mute', 'sym2nom', 'nom2sym', 'z2nom'], desc: t.modes.tmelange.desc },
    ],
    pool: (opts) => elementPool(opts, items),
    cellOf: (e) => periodicCell(e.z),
    cellLabel: (e) => e.symbole,
    fiche: (e) => ({ kind: 'element', z: e.z, symbole: e.symbole, nom: e.nom, famille: e.famille, familleLabel: family(e) }),
    pickedName: (e) => e.nom,
    hoverLabel: (e) => `${e.z} · ${e.symbole} · ${e.nom}`,
    review: {
      title: t.review.title,
      placeholder: t.review.placeholder,
      cardDesc: t.review.cardDesc(items.length),
      columns: ['Z', t.review.symbol, t.review.element, t.review.family],
      hint: t.review.hint,
      cells: (e) => [
        { text: String(e.z), style: 'num' },
        { text: e.symbole, style: 'strong' },
        { text: e.nom, style: 'plain' },
        { text: family(e), style: 'plain' },
      ],
      searchKey: (e) => [String(e.z), e.symbole, e.nom, ...e.alt, family(e)].map(canonFor(pack.locale)).join(' '),
    },
  };
});

export const tableau = makeTableau(FR);
