// Noms des villes et des régions des six cartes de villes : écrit src/data/i18n/<langue>/villes-<pays>.json.
// Usage : node scripts/i18n-cities.mjs en
//
// Sources : Wikidata (CC0), en retrouvant chaque ville par son nom français ET ses coordonnées (Grenade n'est pas la gare
// de Grenade) ; titre de l'article Wikipédia de la langue en contrôle. Régions : Wikidata, contrôlé par Unicode CLDR.
// Un écart sans choix fixé dans FIX est signalé « À RELIRE ».
import { CITIES_DE } from './i18n-fix-de.mjs';
import { CITIES_IT } from './i18n-fix-it.mjs';
import { CITIES_ES } from './i18n-fix-es.mjs';
import { download, french, label, language, plain, wikidata, writeJson } from './i18n-sources.mjs';

const lang = language();
const COUNTRIES = { fr: 'Q142', es: 'Q29', de: 'Q183', it: 'Q38', uk: 'Q145', us: 'Q30' };

/** Choix faits à la main : [nom affiché, autres noms acceptés…]. Villes par identifiant, régions par nom français. */
const FIX = {
  en: {
    villes: {
      'las-palmas': ['Las Palmas de Gran Canaria', 'Las Palmas'],
      'santa-cruz': ['Santa Cruz de Tenerife', 'Santa Cruz'],
      'palma': ['Palma', 'Palma de Mallorca', 'Palma de Majorca'],
      'la-corogne': ['A Coruña', 'La Coruña', 'Corunna'],
      'newcastle': ['Newcastle upon Tyne', 'Newcastle'],
      'hull': ['Hull', 'Kingston upon Hull'],
      'washington': ['Washington, D.C.', 'Washington'],
    },
    regions: {
      'Bourgogne-Franche-Comté': ['Bourgogne-Franche-Comté', 'Burgundy-Franche-Comté'],
      'Corse': ['Corsica'],
      'Normandie': ['Normandy'],
      'Occitanie': ['Occitania'],
      'Asturies': ['Asturias'],
      'Castille-La Manche': ['Castile-La Mancha', 'Castilla-La Mancha'],
      'Communauté de Madrid': ['Community of Madrid', 'Madrid'],
      'Îles Baléares': ['Balearic Islands'],
      'Îles Canaries': ['Canary Islands'],
      'Navarre': ['Navarre'],
      'Région de Murcie': ['Region of Murcia', 'Murcia'],
      'Brême': ['Bremen'],
      'Mecklembourg-Poméranie-Occidentale': ['Mecklenburg-Vorpommern', 'Mecklenburg-Western Pomerania'],
      'Pouilles': ['Apulia', 'Puglia'],
      'Trentin-Haut-Adige': ['Trentino-South Tyrol', 'Trentino-Alto Adige'],
      "Est de l'Angleterre": ['East of England'],
      'Grand Londres': ['Greater London'],
      "Midlands de l'Est": ['East Midlands'],
      "Midlands de l'Ouest": ['West Midlands'],
      "Nord-Est de l'Angleterre": ['North East England', 'North East'],
      "Nord-Ouest de l'Angleterre": ['North West England', 'North West'],
      'Pays de Galles': ['Wales'],
      "Sud-Est de l'Angleterre": ['South East England', 'South East'],
      "Sud-Ouest de l'Angleterre": ['South West England', 'South West'],
      'Yorkshire-et-Humber': ['Yorkshire and the Humber', 'Yorkshire'],
      'District de Columbia': ['District of Columbia', 'Washington, D.C.', 'DC'],
    },
  },
  es: CITIES_ES,
  de: CITIES_DE,
  it: CITIES_IT,
};
const fix = FIX[lang] ?? { villes: {}, regions: {} };

const quoted = (list) => [...new Set(list)].flatMap((s) => ['fr', 'mul'].map((l) => `${JSON.stringify(s)}@${l}`)).join(' ');
const cldr = new Map([...(await download(`https://raw.githubusercontent.com/unicode-org/cldr/release-49/common/subdivisions/${lang}.xml`))
  .matchAll(/<subdivision type="(\w+)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2]]));

/** Noms fautifs ou inutiles des sources, à ne pas accepter. */
const WRONG = { es: ['Hasse', 'provincia de Asturias', 'provincia de Baleares'], de: ['Provinz Asturien'] }[lang] ?? [];

/** « Point(-5.995 37.38) » → distance approchée en degrés. */
function away(point, { lat, lon }) {
  const [x, y] = point.slice(6, -1).split(' ').map(Number);
  return Math.hypot((x - lon) * Math.cos((lat * Math.PI) / 180), y - lat);
}
/** Titre d'article sans sa précision : « Portland, Oregon », « Valencia (city) ». */
const title = (s) => s?.replace(/( \(.*\)|, .*)$/, '');

function named([nom, ...alt]) {
  const seen = new Set([plain(nom), '']);
  const others = alt.filter((s) => s && !WRONG.includes(s) && !seen.has(plain(s)) && seen.add(plain(s)));
  return { nom, ...(others.length ? { alt: others } : {}) };
}

async function country(key) {
  const data = french(`villes-${key}.json`);
  const q = COUNTRIES[key];
  const [places, areas] = await Promise.all([
    wikidata(`SELECT ?fr ?nom ?wiki ?coord ?links WHERE { VALUES ?fr { ${quoted(data.villes.flatMap((v) => [v.nom, ...v.alt]))} }
      ?item rdfs:label ?fr; wdt:P17 wd:${q}; wdt:P625 ?coord; wikibase:sitelinks ?links. FILTER(?links > 20) ${label('item', 'nom', lang)}
      OPTIONAL { ?a schema:about ?item; schema:isPartOf <https://${lang}.wikipedia.org/>; schema:name ?wiki } }`),
    wikidata(`SELECT ?fr ?nom ?code WHERE { VALUES ?fr { ${quoted(data.regions)} } ?item rdfs:label ?fr; wdt:P17 wd:${q}; wdt:P300 ?code. ${label('item', 'nom', lang)} }`),
  ]);
  const doubts = [];
  const villes = {};
  for (const v of data.villes) {
    const near = places.filter((p) => away(p.coord, v) < 0.25).filter((p) => [v.nom, ...v.alt].includes(p.fr)).sort((a, b) => b.links - a.links);
    const best = near[0];
    const names = [best?.nom, title(best?.wiki)];
    const own = fix.villes[v.id];
    if (!own && (!best || names.some((n) => plain(n) !== plain(best.nom)))) doubts.push(`${key} ${v.nom} : ${names.join(' | ')}`);
    if (own || best) villes[v.id] = named([...(own ?? []), ...names]);
  }
  const regions = {};
  for (const r of data.regions) {
    const found = areas.filter((a) => a.fr === r);
    // Le District de Columbia s'appelle « Washington » dans certaines sources : c'est le nom d'un autre État.
    const names = found.flatMap((a) => [a.nom, cldr.get(a.code.replace('-', '').toLowerCase())]).filter((n) => n === r || !data.regions.includes(n));
    const own = fix.regions[r];
    if (!own && (!names[0] || names.some((n) => plain(n) !== plain(names[0])))) doubts.push(`${key} région ${r} : ${names.join(' | ') || 'introuvable'}`);
    if (own || names[0]) regions[r] = named([...(own ?? []), ...names]);
  }
  writeJson(lang, `villes-${key}.json`, { villes, regions });
  console.log(`villes-${key} : ${Object.keys(villes).length}/${data.villes.length} villes, ${Object.keys(regions).length}/${data.regions.length} régions`);
  console.log(Object.entries({ ...villes, ...regions }).map(([k, x]) => `${k}=${[x.nom, ...(x.alt ?? [])].join('/')}`).join('; '));
  for (const d of doubts) console.log('À RELIRE', d);
}

// Wikidata n'accepte que quelques requêtes à la fois.
for (const pair of [['fr', 'es'], ['de', 'it'], ['uk', 'us']]) await Promise.all(pair.map(country));
