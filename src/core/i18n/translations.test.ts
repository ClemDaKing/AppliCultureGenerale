// Contrôles d'une vraie traduction : rien d'oublié en français, aucune réponse ambiguë.
import { describe, expect, it } from 'vitest';
import { CONTACT_EMAIL } from '../contact';
import { allBoards } from '../online/formats';
import { evaluateTyped, rightAnswer } from '../question';
import { canonFor } from '../normalize';
import { isEligible, kindOf } from '../queue';
import { createRegistry, registry } from '../registry';
import type { Theme } from '../types';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { it as ita } from './it';
import { FR, type LocalePack } from './pack';

const PACKS: readonly (readonly [string, LocalePack])[] = [['en', en], ['es', es], ['de', de], ['it', ita]];

/** Tous les textes d'un dictionnaire, avec leur chemin. Les phrases à compléter reçoivent des valeurs neutres. */
function leaves(x: unknown, path = ''): [string, string][] {
  if (typeof x === 'string') return [[path, x]];
  if (typeof x === 'function') {
    const args = Array.from({ length: Math.max(x.length, 1) }, () => 7);
    try {
      return leaves((x as (...a: readonly unknown[]) => unknown)(...args), `${path}()`);
    } catch {
      return []; // Attend autre chose qu'une valeur simple : couvert par les écrans rendus.
    }
  }
  if (typeof x !== 'object' || x === null) return [];
  return Object.entries(x).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

/** Un mot et ses formes privées d'une lettre. */
const variants = (s: string) => [s, ...Array.from(s, (_, i) => s.slice(0, i) + s.slice(i + 1))];

/** Textes identiques en français et dans la langue, relus un par un. */
const SAME: Readonly<Record<string, readonly string[]>> = {
  en: [
    '7 questions', 'Austin', 'Brandt', 'Canada', 'Code', 'Continent', 'Culture', 'Curioquiz', 'Europe', 'Films', 'France', 'Hitchcock',
    'Institutions', 'Kennedy', 'Kohl', 'Lincoln', 'Merkel', 'Obama', 'Ottawa', 'Question', 'Schmidt', 'TX',
    'Texas', 'Titanic', 'Trump', 'Type', 'actinide', 'lanthanide', 'yen',
    CONTACT_EMAIL,
  ],
  es: [
    'Austin', 'Brandt', 'Curioquiz', 'Fémur', 'Hitchcock', 'Kennedy', 'Kohl', 'Lincoln', 'Merkel', 'Obama', 'Ottawa', 'Schmidt', 'TX',
    'Texas', 'Titanic', 'Trump', 'yen',
    CONTACT_EMAIL,
  ],
  de: [
    'Austin', 'Brandt', 'Curioquiz', 'Dynastie', 'Hitchcock', 'Kennedy', 'Kohl', 'Lincoln', 'Merkel', 'Obama', 'Ottawa', 'Schmidt', 'TX',
    'Texas', 'Titanic', 'Trump',
    CONTACT_EMAIL,
  ],
  it: [
    'Austin', 'Brandt', 'Canada', 'Capitale', 'Curioquiz', 'E-mail', 'Hitchcock', 'Kennedy', 'Kohl', 'Land', 'Lincoln', 'Merkel', 'Obama',
    'Ottawa', 'Schmidt', 'TX', 'Texas', 'Titanic', 'Trump', 'yen',
    CONTACT_EMAIL,
  ],
};

describe.each(PACKS)('traduction %s', (locale, pack) => {
  it('ne garde aucun texte français', () => {
    const { texts, engine, ui } = pack;
    const french = new Map(leaves({ texts: FR.texts, engine: FR.engine, ui: FR.ui }));
    const all = leaves({ texts, engine, ui });
    expect(all.length).toBeGreaterThan(400);
    const kept = all.filter(([path, s]) => french.get(path) === s && /\p{L}{2}/u.test(s) && !SAME[locale]?.includes(s));
    expect(kept).toEqual([]);
  });

  it('n’utilise pas la ponctuation française', () => {
    const { texts, engine, ui } = pack;
    expect(leaves({ texts, engine, ui }).filter(([, s]) => /[«»\u00a0\u202f]| [:;!?]/.test(s))).toEqual([]);
  });

  const themes = createRegistry(pack).list();

  it('garde les classements du français', () => {
    expect(allBoards(themes)).toEqual(allBoards(themes.map((t) => registry.get(t.id))));
  });

  it.each(themes.map((t) => [t.id, t] as const))('%s : mêmes réponses communes à plusieurs items qu’en français', (id, theme) => {
    // Deux monnaies confondues en une, ou « franc CFA » traduit de deux façons, fausseraient un QCM.
    const groups = (t: Theme) => Object.keys(t.kinds).filter((k) => kindOf(t, k).answer.kind === 'text').map((kindId) => {
      const by = new Map<string, string[]>();
      for (const it of t.items.filter((x) => isEligible(kindOf(t, kindId), x))) {
        const right = rightAnswer(t, { itemId: it.id, kindId });
        by.set(right, [...(by.get(right) ?? []), it.id].sort());
      }
      return [kindId, [...by.values()].map((ids) => ids.join(' ')).sort()];
    });
    expect(groups(theme)).toEqual(groups(registry.get(id)));
  });

  /** Réponses d'un autre item acceptées à tort (« Cerium » pour « Curium »), par identifiant : la tolérance d'orthographe est voulue. */
  function confusions(theme: Theme): string[] {
    return Object.keys(theme.kinds).filter((k) => kindOf(theme, k).answer.kind === 'text').flatMap((kindId) => {
      const { answer } = kindOf(theme, kindId);
      if (answer.kind !== 'text') return [];
      const items = theme.items.filter((it) => isEligible(kindOf(theme, kindId), it));
      const rights = items.map((it) => rightAnswer(theme, { itemId: it.id, kindId }));
      const canonical = canonFor(theme.locale);
      /** Premier identifiant qui a cette réponse, quel que soit l'ordre d'affichage dans la langue. */
      const owner = (r: string) => items.filter((_, i) => rights[i] === r).map((it) => it.id).sort()[0];
      // Présélection : deux mots à une lettre près ont une forme commune. `judge` tranche ensuite, sans comparer des centaines de films deux à deux.
      const near = new Map<string, Set<string>>();
      for (const r of rights) for (const v of variants(canonical(r))) near.set(v, (near.get(v) ?? new Set()).add(r));
      return items.flatMap((it, i) => {
        const candidates = new Set([rights[i] ?? '', ...answer.alt(it)].flatMap((s) => variants(canonical(s)).flatMap((v) => [...(near.get(v) ?? [])])));
        return [...candidates]
          .filter((r) => r !== rights[i] && evaluateTyped(theme, { itemId: it.id, kindId }, r)?.ok)
          .map((r) => `${kindId} : ${owner(r)} accepté pour ${it.id}`);
      });
    });
  }

  it.each(themes.map((t) => [t.id, t] as const))('%s : aucune confusion absente du français', (id, theme) => {
    const french = new Set(confusions(registry.get(id)));
    expect(confusions(theme).filter((c) => !french.has(c))).toEqual([]);
  });
});

describe('éléments en anglais', () => {
  const theme = createRegistry(en).get('tableau');
  const ok = (z: string, s: string) => evaluateTyped(theme, { itemId: z, kindId: 'mute' }, s)?.ok;

  it('accepte les deux orthographes et le nom français', () => {
    for (const s of ['Aluminium', 'aluminum', 'the aluminium']) expect(ok('13', s)).toBe(true);
    for (const s of ['Sulfur', 'Sulphur', 'Soufre']) expect(ok('16', s)).toBe(true);
    for (const s of ['Caesium', 'Cesium']) expect(ok('55', s)).toBe(true);
    for (const s of ['Tungsten', 'Wolfram']) expect(ok('74', s)).toBe(true);
    expect(ok('26', 'Copper')).toBe(false);
  });
});

describe('réponses attendues en anglais', () => {
  it('la frise des présidents ne garde aucun nom court français', () => {
    const theme = createRegistry(en).get('presidentsus');
    if (theme.typology !== 'chronology-timeline') throw new Error('typologie inattendue');
    const labels = theme.items.map((it) => theme.barLabel(it));
    expect(labels.filter((s) => /père|fils|mandat/.test(s))).toEqual([]);
    expect(labels).toEqual(expect.arrayContaining(['Bush Sr.', 'Bush Jr.']));
  });

  const ok = (id: string, itemId: string, kindId: string, s: string) => evaluateTyped(createRegistry(en).get(id), { itemId, kindId }, s)?.ok;

  it.each([
    ['culture', 'us', 'capitale', ['Washington, D.C.', 'Washington DC', 'Washington']],
    ['culture', 'ua', 'capitale', ['Kyiv', 'Kiev']],
    ['culture', 'ag', 'capitale', ['Saint John\'s', 'St. John’s', 'St Johns']],
    ['culture', 'bj', 'monnaie', ['CFA franc', 'West African CFA franc', 'franc CFA']],
    ['culture', 'gb', 'monnaie', ['pound sterling', 'British pound']],
    ['culture', 'pa', 'monnaie', ['balboa', 'US dollar', 'American dollar']],
    ['drapeaux', 'kn', 'flag2name', ['Saint Kitts and Nevis', 'St Kitts and Nevis']],
    ['drapeaux', 'nl', 'flag2name', ['Netherlands', 'the Netherlands', 'Holland', 'Pays-Bas']],
    ['drapeaux', 'ci', 'flag2name', ['Ivory Coast', 'Côte d’Ivoire']],
    ['drapeaux', 'tr', 'flag2name', ['Turkey', 'Türkiye']],
    ['etats', 'CA', 'etcode', ['California', 'Californie']],
    ['fleuvesus', 'ohio', 'fudest', ['the Mississippi', 'Mississippi', 'Mississippi River']],
    ['villes-es', 'seville', 'vesnom', ['Seville', 'Sevilla', 'Séville']],
    ['villes-de', 'cologne', 'vdenom', ['Cologne', 'Köln']],
    ['villes-it', 'bari', 'vitreg', ['Apulia', 'Puglia', 'Pouilles']],
    ['villes-uk', 'leeds', 'vukreg', ['Yorkshire and the Humber', 'Yorkshire']],
    ['villes-us', 'saint-louis', 'vusnom', ['St. Louis', 'Saint Louis']],
    ['os', 'omoplate', 'osnom', ['Scapula', 'the shoulder blade', 'shoulderblade', 'Omoplate']],
    ['os', 'cubitus', 'osdesc', ['Ulna', 'Cubitus']],
    ['cinema', 'a-bout-de-souffle', 'oeuvre', ['Breathless', 'À bout de souffle', 'Contempt']],
    ['cinema', 'stalker', 'auteur', ['Andrei Tarkovsky', 'Tarkovsky', 'Andreï Tarkovski', 'Tarkovski']],
    ['cinema', 'barton-fink', 'auteur', ['Joel and Ethan Coen', 'Coen', 'Joel et Ethan Coen']],
    ['cinema', 'intouchables', 'auteur', ['Olivier Nakache and Éric Toledano', 'Toledano and Nakache', 'Nakache et Toledano']],
    ['cinema', 'harry-potter-a-l-ecole-des-sorciers', 'oeuvre', ["Harry Potter and the Sorcerer's Stone"]],
    ['cinema', 'fargo', 'auteur', ['Coen brothers', 'the Coen brothers']],
    ['cinema', 'bonnie-et-clyde', 'oeuvre', ['Bonnie & Clyde']],
    ['cinema', 'asterix-et-obelix-mission-cleopatre', 'oeuvre', ['Asterix and Obelix: Mission Cleopatra']],
    ['cinema', 'les-101-dalmatiens', 'oeuvre', ['101 Dalmatians']],
    ['cinema', 'huit-et-demi', 'oeuvre', ['8 1/2', 'Eight and a Half']],
    ['cinema', 'stalker', 'acteur', ['Alexander Kaidanovsky', 'Alexandre Kaïdanovski']],
    ['culture', 'tt', 'capitale', ['Port of Spain']],
    ['drapeaux', 'tt', 'flag2name', ['Trinidad & Tobago']],
    ['drapeaux', 'ae', 'flag2name', ['UAE']],
    ['culture', 'ae', 'continent', ['Asia', 'Asie']],
    ['presidentsus', '41', 'mute', ['Bush Senior', 'George Bush Sr.', 'Bush père']],
    ['presidentsus', '43', 'mute', ['Bush Jr.', 'Bush fils']],
    ['fleuvesus', 'mississippi', 'fudest', ['Gulf of Mexico', 'the Gulf of Mexico', 'golfe du Mexique']],
  ] as const)('%s, %s, %s', (id, item, kind, answers) => {
    expect(answers.filter((s) => !ok(id, item, kind, s))).toEqual([]);
  });

  it('refuse les voisins de nom', () => {
    expect(ok('os', 'tibia', 'osnom', 'Fibula')).toBe(false);
    expect(ok('os', 'carpes', 'osnom', 'Tarsals')).toBe(false);
    expect(ok('villes-uk', 'manchester', 'vukreg', 'South West England')).toBe(false);
    expect(ok('drapeaux', 'dm', 'flag2name', 'Dominican Republic')).toBe(false);
    expect(ok('drapeaux', 'cg', 'flag2name', 'Democratic Republic of the Congo')).toBe(false);
    expect(ok('drapeaux', 'kp', 'flag2name', 'South Korea')).toBe(false);
    // « Chine », accepté, serait à une lettre de « Chile ».
    expect(ok('drapeaux', 'cn', 'flag2name', 'Chile')).toBe(false);
  });
});
