// Noms des 50 États américains et de leurs capitales dans une langue : écrit src/data/i18n/<langue>/states.json.
// Usage : node scripts/i18n-states.mjs en
//
// Sources : Wikidata (CC0) ; en contrôle, les noms anglais déjà présents dans les données françaises et, en anglais, GeoNames (CC BY).
import { STATES_DE } from './i18n-fix-de.mjs';
import { STATES_IT } from './i18n-fix-it.mjs';
import { STATES_ES } from './i18n-fix-es.mjs';
import { download, french, label, language, plain, wikidata, write } from './i18n-sources.mjs';

const lang = language();
/** Noms absents de Wikidata ou choisis à la main. */
const own = { es: STATES_ES, de: STATES_DE, it: STATES_IT }[lang] ?? {};
const [found, geonames] = await Promise.all([
  wikidata(`SELECT ?code ?fr ?nom ?capitale WHERE { ?s wdt:P300 ?code; wdt:P36 ?cap. FILTER(STRSTARTS(?code, "US-"))
    ${label('s', 'nom', lang)} ${label('cap', 'capitale', lang)} ${label('cap', 'fr', 'fr')} }`),
  lang === 'en' ? download('https://download.geonames.org/export/dump/admin1CodesASCII.txt') : '',
]);
const second = new Map(geonames.split('\n').map((l) => l.split('\t')).map((c) => [c[0], c[1]]));

const states = french('etats.json');
const entries = [];
const doubts = [];
for (const s of states) {
  if (own[s.code]) {
    entries.push([s.code, own[s.code]]);
    continue;
  }
  const rows = found.filter((x) => x.code === `US-${s.code}`);
  if (rows.length !== 1) {
    doubts.push(`${s.code} ${s.nom} : ${rows.length} résultats dans Wikidata`);
    if (!rows.length) continue;
  }
  const { nom, capitale, fr } = rows[0];
  if (lang === 'en' && second.get(`US.${s.code}`) !== nom) doubts.push(`${s.code} : ${nom} (Wikidata), ${second.get(`US.${s.code}`)} (GeoNames)`);
  if (lang === 'en' && ![s.nom, ...s.alt].map(plain).includes(plain(nom))) doubts.push(`${s.code} : ${nom} (Wikidata), ${[s.nom, ...s.alt].join(' / ')} (données françaises)`);
  if (![s.capitale, ...s.capitaleAlt].map(plain).some((c) => c === plain(fr) || c === plain(capitale))) doubts.push(`${s.code} capitale : ${capitale} (Wikidata), ${s.capitale} (données françaises)`);
  entries.push([s.code, { nom, capitale }]);
}
write(lang, 'states.json', entries, doubts, states.length);
