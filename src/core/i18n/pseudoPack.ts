// Fausse langue, pour les tests seulement : chaque texte et chaque nom français est marqué.
// Un texte sans marque a échappé à la traduction. Les suffixes varient, pour qu'aucun nom traduit n'en égale un autre
// par hasard : une règle qui compare les noms affichés (capitale et pays, ville et région) donnerait un autre résultat.
import de from '../../data/themes/villes-de.json';
import es from '../../data/themes/villes-es.json';
import fr from '../../data/themes/villes-fr.json';
import it from '../../data/themes/villes-it.json';
import uk from '../../data/themes/villes-uk.json';
import us from '../../data/themes/villes-us.json';
import type { CityData } from '../themes/cities';
import { BONES } from '../themes/os';
import { FILMS } from '../themes/cinema';
import { COUNTRIES } from '../themes/countries';
import { ELEMENTS } from '../themes/tableau';
import { PRESIDENTS_US } from '../themes/presidentsUs';
import { STATES } from '../themes/etats';
import { US_RIVERS } from '../themes/fleuvesUs';
import type { DataNames } from './data';
import { FR, type LocalePack } from './pack';

export const MARK = '¤';
export const mark = (s: string, suffix = 'xq') => (s ? `${MARK}${s} ${suffix}` : s);

/** Marque toutes les chaînes d'un dictionnaire, y compris celles que renvoient ses fonctions. */
function markAll<T>(value: T): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return mark(v);
    if (typeof v === 'function') return (...args: unknown[]) => walk(v(...args));
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}

function byId<I, T>(items: readonly I[], id: (it: I) => string, make: (it: I) => T): Readonly<Record<string, T>> {
  return Object.fromEntries(items.map((it) => [id(it), make(it)]));
}

const cityNames = (data: CityData) => ({
  villes: byId(data.villes, (c) => c.id, (c) => ({ nom: mark(c.nom) })),
  regions: byId(data.regions, (r) => r, (r) => ({ nom: mark(r, 'xr') })),
});

const names: DataNames = {
  elements: byId(ELEMENTS, (e) => e.id, (e) => ({ nom: mark(e.nom) })),
  countries: byId(COUNTRIES, (c) => c.code, (c) => ({
    nom: mark(c.nom),
    capitale: mark(c.capitale, 'xk'),
    monnaie: mark(c.monnaie, 'xm'),
    ...(c.capitaleNote ? { capitaleNote: mark(c.capitaleNote) } : {}),
  })),
  states: byId(STATES, (s) => s.code, (s) => ({ nom: mark(s.nom), capitale: mark(s.capitale, 'xk') })),
  rivers: byId(US_RIVERS, (r) => r.key, (r) => ({ nom: mark(r.nom), label: mark(r.nom), note: mark(r.note) })),
  seas: byId(['mexique', 'californie', 'pacifique', 'atlantique'], (k) => k, (k) => ({ label: mark(k, 'xs') })),
  bones: byId(BONES, (b) => b.id, (b) => ({ nom: mark(b.nom), desc: mark(b.desc, 'xd') })),
  films: byId(FILMS, (f) => f.id, (f) => ({ titre: mark(f.titre) })),
  people: {
    and: 'xqand',
    names: byId(FILMS.flatMap((f) => [...f.auteur.split(/, | et /), ...(f.acteurs ?? [])]), (p) => p, (p) => mark(p)),
    teams: {},
  },
  leaders: { presidentsus: byId(PRESIDENTS_US, (p) => p.id, (p) => ({ precision: mark(p.precision ?? '-'), court: mark(p.court) })) },
  cities: {
    'villes-fr': cityNames(fr), 'villes-es': cityNames(es), 'villes-de': cityNames(de),
    'villes-it': cityNames(it), 'villes-uk': cityNames(uk), 'villes-us': cityNames(us),
  },
};

export const pseudoPack: LocalePack = { locale: 'en', texts: markAll(FR.texts), engine: markAll(FR.engine), ui: markAll(FR.ui), names };
