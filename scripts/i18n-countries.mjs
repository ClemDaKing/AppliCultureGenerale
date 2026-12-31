// Noms des pays, de leurs capitales et de leurs monnaies dans une langue : écrit src/data/i18n/<langue>/countries.json.
// Usage : node scripts/i18n-countries.mjs en
//
// Sources : Unicode CLDR pour les pays et les monnaies, Wikidata (CC0) pour les capitales et en contrôle des pays,
// GeoNames (CC BY) en contrôle des capitales, des codes de monnaie et, en anglais, des noms.
// Les noms qui diffèrent d'une source à l'autre deviennent des réponses acceptées. Les écarts sans choix fixé dans FIX
// sont signalés « À RELIRE ».
import { COUNTRIES_DE } from './i18n-fix-de.mjs';
import { COUNTRIES_IT } from './i18n-fix-it.mjs';
import { COUNTRIES_ES } from './i18n-fix-es.mjs';
import { capital, download, french, json, label, language, plain, wikidata, write } from './i18n-sources.mjs';

const lang = language();
const CLDR = 'https://raw.githubusercontent.com/unicode-org/cldr-json/49.0.0/cldr-json';

/** Choix faits à la main, après relecture des écarts. `nom`, `capitale`, `monnaie` remplacent la source ; `…Alt` s'ajoutent. */
const FIX = {
  en: {
    note: { il: 'disputed status', ps: 'disputed status' },
    countries: {
      mk: { alt: ['Macedonia'] },
      ae: { alt: ['UAE', 'Emirates'] },
      gb: { alt: ['UK', 'Great Britain', 'Britain'] },
      cv: { nom: 'Cape Verde' },
      cg: { nom: 'Republic of the Congo' },
      cd: { nom: 'Democratic Republic of the Congo', alt: ['DR Congo', 'DRC'] },
      ci: { nom: 'Ivory Coast' },
      gm: { nom: 'Gambia' },
      cz: { nom: 'Czechia' },
      ie: { nom: 'Ireland' },
      nl: { nom: 'Netherlands', alt: ['Holland'] },
      cn: { nom: 'China' },
      ps: { nom: 'Palestine' },
      tl: { nom: 'Timor-Leste' },
      tr: { nom: 'Turkey' },
      us: { nom: 'United States', alt: ['United States of America'], capitale: 'Washington, D.C.' },
      va: { nom: 'Vatican City', alt: ['Holy See'] },
      bs: { nom: 'Bahamas' },
      fm: { nom: 'Micronesia' },
      gq: { capitale: 'Ciudad de la Paz' },
      vc: { nom: 'Saint Vincent and the Grenadines', alt: ['St. Vincent and the Grenadines'] },
      mm: { nom: 'Myanmar', alt: ['Burma'], capitale: 'Naypyidaw' },
      ag: { capitale: "Saint John's", capitaleAlt: ["St. John's"] },
      gd: { capitale: "Saint George's", capitaleAlt: ["St. George's"] },
      lu: { capitale: 'Luxembourg', capitaleAlt: ['Luxembourg City'] },
      kz: { capitale: 'Astana' },
      lk: { capitale: 'Sri Jayawardenepura Kotte', capitaleAlt: ['Kotte'] },
      ki: { capitale: 'Tarawa', capitaleAlt: ['South Tarawa'] },
      nr: { capitale: 'Yaren' },
      pw: { capitale: 'Ngerulmud' },
      to: { capitale: "Nuku'alofa" },
    },
    /** Par nom français de la monnaie. */
    currencies: {
      'franc CFA': ['CFA franc'],
      'balboa': ['balboa', 'US dollar', 'American dollar'],
      'mark convertible': ['convertible mark'],
      'livre sterling': ['pound sterling', 'sterling'],
      'yuan': ['yuan', 'renminbi'],
      'shekel': ['shekel', 'new shekel'],
      'ZiG': ['ZiG', 'Zimbabwe gold'],
      'dollar américain': ['US dollar', 'American dollar', 'United States dollar'],
      'sum ouzbek': ['Uzbekistani som', 'Uzbek sum', 'Uzbek som', 'sum'],
      'dollar guyanien': ['Guyanese dollar'],
      "pa'anga": ["pa'anga"],
    },
  },
  es: COUNTRIES_ES,
  de: COUNTRIES_DE,
  it: COUNTRIES_IT,
};
const fix = FIX[lang] ?? { note: {}, countries: {}, currencies: {} };

const [territories, currencies, usage, capitals, labels, geonames] = await Promise.all([
  json(`${CLDR}/cldr-localenames-full/main/${lang}/territories.json`).then((j) => j.main[lang].localeDisplayNames.territories),
  json(`${CLDR}/cldr-numbers-full/main/${lang}/currencies.json`).then((j) => j.main[lang].numbers.currencies),
  json(`${CLDR}/cldr-core/supplemental/currencyData.json`).then((j) => j.supplemental.currencyData.region),
  wikidata(`SELECT ?code ?fr ?nom WHERE { ?c wdt:P297 ?code; p:P36 [ps:P36 ?cap; wikibase:rank ?r]. FILTER(?r != wikibase:DeprecatedRank)
    ${label('cap', 'nom', lang)} ${label('cap', 'fr', 'fr')} }`),
  wikidata(`SELECT ?code ?nom WHERE { ?c wdt:P297 ?code. ${label('c', 'nom', lang)} }`),
  download('https://download.geonames.org/export/dump/countryInfo.txt'),
]);
const second = new Map(geonames.split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')).map((c) => [c[0], { nom: c[4], capitale: c[5], monnaie: c[10] }]));

/** « Trinidad & Tobago » → « Trinidad and Tobago », « St. Lucia » → « Saint Lucia ». */
const long = (s) => (lang === 'en' ? s.replaceAll(' & ', ' and ').replace(/^St\. /, 'Saint ') : s).replaceAll(/[’ʻ]/g, "'");
/** Sans répétition, et sans la bonne réponse. */
const others = (right, list) => {
  const seen = new Set([plain(right), '']);
  return list.filter((s) => s && !seen.has(plain(s)) && seen.add(plain(s)));
};

const countries = french('pays.json');
const entries = [];
const doubts = [];
/** Une monnaie française ↔ un seul nom traduit, et l'inverse : sinon un QCM aurait deux bonnes réponses. */
const pairs = new Map();
for (const p of countries) {
  const code = p.code.toUpperCase();
  const own = fix.countries[p.code] ?? {};
  const geo = second.get(code);
  const wiki = labels.filter((x) => x.code === code).map((x) => long(x.nom));
  const variants = Object.keys(territories).filter((k) => k === code || k.startsWith(`${code}-alt`)).map((k) => (lang === 'en' ? territories[k].replaceAll(' & ', ' and ') : territories[k]));
  const nom = own.nom ?? long(territories[code]);
  const sources = [long(territories[code]), ...wiki, ...(lang === 'en' ? [geo.nom] : [])];
  if (!own.nom && sources.some((s) => plain(s) !== plain(nom))) doubts.push(`${code} pays : ${sources.join(' | ')}`);

  const found = [...new Set(capitals.filter((x) => x.code === code && plain(x.fr) === plain(p.capitale)).map((x) => long(x.nom)))];
  const capitale = own.capitale ?? found[0];
  if (!own.capitale && (found.length !== 1 || (lang === 'en' && plain(found[0]) !== plain(geo.capitale)))) doubts.push(`${code} capitale « ${p.capitale} » : ${found.join(' | ')} (Wikidata), ${geo.capitale} (GeoNames)`);

  // CLDR donne toutes les monnaies en cours ; celle de GeoNames départage, sauf pour la Bulgarie passée à l'euro.
  const current = (usage[code] ?? []).flatMap((o) => Object.entries(o)).filter(([, v]) => !v._to && v._tender !== 'false').map(([c]) => c);
  const iso = current.length === 1 ? current[0] : geo.monnaie;
  if (!current.includes(iso)) doubts.push(`${code} monnaie : ${current} (CLDR), ${geo.monnaie} (GeoNames)`);
  const full = currencies[iso]['displayName-count-one'] ?? currencies[iso].displayName;
  // Nom court quand le français l'est aussi : « kwanza », et non « Angolan kwanza », qui donnerait la réponse.
  // En espagnol et en italien, le nom vient en premier : « kuanza angoleño ».
  // En allemand, il se cache aussi au bout d'un mot composé (« Gambia-Dalasi ») et garde sa majuscule.
  const short = lang === 'de' ? capital(full.split(/[ -]/).at(-1)) : full.split(' ').at(/^(es|it)$/.test(lang) ? 0 : -1).toLowerCase();
  const [monnaie, ...moreNames] = fix.currencies[p.monnaie] ?? [p.monnaie.includes(' ') ? long(full) : short];
  if (pairs.has(p.monnaie) && pairs.get(p.monnaie) !== monnaie) doubts.push(`${code} : « ${p.monnaie} » a deux traductions`);
  pairs.set(p.monnaie, monnaie);

  const alt = others(nom, [...(own.alt ?? []), ...variants, ...sources]);
  const capitaleAlt = others(capitale, own.capitaleAlt ?? []);
  const monnaieAlt = others(monnaie, [...moreNames, long(full)]);
  entries.push([p.code, {
    nom, ...(alt.length ? { alt } : {}),
    capitale, ...(capitaleAlt.length ? { capitaleAlt } : {}), ...(p.capitaleNote ? { capitaleNote: fix.note[p.code] } : {}),
    monnaie, ...(monnaieAlt.length ? { monnaieAlt } : {}),
  }]);
  if (p.capitaleNote && !fix.note[p.code]) doubts.push(`${code} : précision « ${p.capitaleNote} » à traduire`);
}
if (new Set(pairs.values()).size !== pairs.size) doubts.push('Deux monnaies différentes portent le même nom');
write(lang, 'countries.json', entries, doubts, countries.length);
