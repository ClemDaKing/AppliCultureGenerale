// Outils des tests « figés » : décrivent en texte tout ce qu'un thème montre au joueur.
import { createHash } from 'node:crypto';
import { boardsOf } from '../core/online/formats';
import { DEFAULT_OPTIONS } from '../core/options';
import { isEligible, kindOf, makeChoices } from '../core/queue';
import { seededRng } from '../core/random';
import type { AnyTheme, BaseItem, GameOptions, QuestionKind, Theme } from '../core/types';
import { assertNever } from '../core/assertNever';

export const ALL_OPTIONS: GameOptions = { ...DEFAULT_OPTIONS, count: 'all', elements: 'all' };

/** JSON sur une ligne ; les ensembles deviennent des listes, les fonctions sont ignorées. */
const line = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (x instanceof Set ? [...x] : x)) ?? 'undefined';

/** Une longue liste est résumée par sa taille et son empreinte. */
const digest = (list: readonly string[]): string =>
  `${list.length} valeurs, ${createHash('sha256').update(line(list)).digest('hex').slice(0, 12)}`;

/** Champs d'un thème visibles à l'écran (les champs internes peuvent évoluer librement). */
const SHOWN = [
  'title', 'tab', 'category', 'intro', 'settings', 'map', 'layer', 'mapLabel', 'shortcut', 'credit', 'size', 'markers', 'range', 'ticks',
] as const;

/** Données propres à la typologie, item par item. */
function visual(theme: Theme, id: string): unknown {
  switch (theme.typology) {
    case 'geo-map': {
      const it = theme.items.find((x) => x.id === id);
      return it && { survol: theme.hoverLabel(it), repere: theme.pickedTag?.(it) };
    }
    case 'visual-ident':
      return null;
    case 'structured-matrix': {
      const it = theme.items.find((x) => x.id === id);
      return it && { survol: theme.hoverLabel(it), case: theme.cellLabel(it), place: theme.cellOf(it) };
    }
    case 'chronology-timeline': {
      const it = theme.items.find((x) => x.id === id);
      return it && { survol: theme.hoverLabel(it), barre: theme.barLabel(it), periode: theme.spanOf(it) };
    }
    case 'attribute-quiz': {
      const it = theme.items.find((x) => x.id === id);
      return it && { titre: theme.heading(it), champs: theme.fields.map((f) => [f.label, f.value(it)]) };
    }
    default:
      return assertNever(theme);
  }
}

function answerLine(kind: QuestionKind<BaseItem>, it: BaseItem): string {
  const a = kind.answer;
  if (a.kind === 'click') return 'clic';
  const pool = a.pool(it, ALL_OPTIONS);
  const choices = makeChoices(a.right(it), pool, seededRng(5));
  if (a.kind === 'pick') return line({ juste: a.right(it), nom: a.label(a.right(it)), choix: choices, tirage: digest(pool) });
  return line({ juste: a.right(it), aussi: a.alt(it), exact: a.exactFor?.(it) ?? a.exact, choix: choices, tirage: digest(pool) });
}

/** Tout le contenu d'un thème, une information par ligne. */
export function dumpTheme(theme: Theme): string {
  const t: AnyTheme = theme;
  const { items, kinds, modes, review } = theme;
  const out: string[] = [`# ${theme.id}`];
  const props = new Map<string, unknown>(Object.entries(theme));
  for (const k of SHOWN) if (props.has(k)) out.push(`${k} : ${line(props.get(k))}`);
  out.push(`révision : ${line(review)}`);
  for (const m of modes) out.push(`mode : ${line(m)}`, `classements : ${boardsOf(t, m).map((b) => `${b.id}:${b.n}`).join(' ')}`);
  for (const [id, k] of Object.entries(kinds)) {
    out.push(`question ${id} : ${line({ label: k.label, map: k.map, help: k.help, placeholder: k.answer.kind === 'text' ? k.answer.placeholder : null })}`);
  }
  for (const it of t.items) {
    out.push('', `## ${it.id}`, `fiche : ${line(t.fiche(it))}`, `nom : ${t.pickedName(it)}`, `visuel : ${line(visual(theme, it.id))}`);
    out.push(`ligne : ${line(review.cells(it as never))} | ${t.review.searchKey(it)} | ${t.review.note?.(it) ?? ''}`);
    for (const id of Object.keys(kinds)) {
      const kind = kindOf(t, id);
      if (isEligible(kind, it)) out.push(`${id} : ${line(kind.subject(it, seededRng(9)))} → ${answerLine(kind, it)}`);
    }
  }
  out.push('', `${items.length} items`, '');
  return out.join('\n');
}

/** Textes lisibles d'un rendu HTML : contenu, et attributs lus à voix haute ou affichés. */
export function visibleTexts(html: string): string {
  const out: string[] = [];
  for (const m of html.matchAll(/<[^>]*>|[^<]+/g)) {
    const part = m[0];
    if (!part.startsWith('<')) out.push(part);
    else for (const a of part.matchAll(/ (aria-label|title|placeholder|alt|aria-roledescription)="([^"]+)"/g)) out.push(`[${a[1]}] ${a[2]}`);
  }
  return out.map((s) => s.trim()).filter(Boolean).join('\n');
}
