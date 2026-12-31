// Titres des films et noms des personnes dans une langue : écrit src/data/i18n/<langue>/films.json.
// Usage : node scripts/i18n-films.mjs en
//
// Source : Wikidata (CC0). Un film est retrouvé par un de ses titres, puis confirmé par son réalisateur ET son année
// (à un an près) : huit films s'appellent « La Belle et la Bête ». Le titre de l'article Wikipédia de la langue l'emporte
// sur le nom Wikidata ; l'autre reste accepté. Tout écart est signalé « À RELIRE ».
import { french, json, language, plain, wikidata, writeJson } from './i18n-sources.mjs';
import { NO_SHORT_DE } from './i18n-films-de.mjs';
import { NO_SHORT_IT } from './i18n-films-it.mjs';
import { FILM_FIX, FILM_IDS } from './i18n-films-fix.mjs';

const lang = language();
const fix = FILM_FIX[lang] ?? { titres: {}, personnes: {} };
const films = french('films.json');
const quoted = (list) => [...new Set(list)].flatMap((s) => ['fr', 'en', 'mul'].map((l) => `${JSON.stringify(s)}@${l}`)).join(' ');
/** « Joel et Ethan Coen » → « Joel », « Ethan Coen » : même découpage que core/themes/cinema.ts. */
const people = (s) => s.split(/, | et /);
const last = (s) => plain(s.split(' ').at(-1));

/** Par lots, deux requêtes à la fois : Wikidata ralentit ou refuse au-delà. */
async function inBatches(list, size, query) {
  const lots = Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
  const out = [];
  for (let i = 0; i < lots.length; i += 2) out.push(...(await Promise.all(lots.slice(i, i + 2).map((l) => wikidata(query(l))))).flat());
  return out;
}

const DETAILS = `?item wdt:P57 ?d; wdt:P577 ?date; wikibase:sitelinks ?links. ?d rdfs:label ?dl FILTER(lang(?dl) IN ("fr", "en", "mul"))
  OPTIONAL { ?item rdfs:label ?n0 FILTER(lang(?n0) = "${lang}") } OPTIONAL { ?item rdfs:label ?n1 FILTER(lang(?n1) = "mul") }
  OPTIONAL { ?a schema:about ?item; schema:isPartOf <https://${lang}.wikipedia.org/>; schema:name ?w } }
  GROUP BY ?item ?links`;
const SELECT = `SELECT ?item ?links (SAMPLE(COALESCE(?n0, ?n1)) AS ?nom) (SAMPLE(?w) AS ?wiki)
  (GROUP_CONCAT(DISTINCT STR(YEAR(?date)); separator="|") AS ?years) (GROUP_CONCAT(DISTINCT ?dl; separator="|") AS ?dirs)`;

console.time('films');
const [byTitle, byId] = await Promise.all([
  inBatches(films, 75, (l) => `${SELECT} (GROUP_CONCAT(DISTINCT ?t; separator="|") AS ?titles) WHERE { VALUES ?t { ${quoted(l.flatMap((f) => [f.titre, ...f.alt]))} } ?item rdfs:label ?t. ${DETAILS}`),
  wikidata(`${SELECT} WHERE { VALUES ?item { wd:Q1 ${Object.values(FILM_IDS).map((q) => `wd:${q}`).join(' ')} } ${DETAILS}`),
]);
const same = (f, x) => {
  const dirs = x.dirs.split('|').map(last);
  return people(f.auteur).map(last).some((d) => dirs.includes(d)) && x.years.split('|').some((y) => Math.abs(Number(y) - f.annee) <= 1);
};
const byTitles = new Map();
for (const x of byTitle) for (const t of x.titles.split('|')) byTitles.set(t, [...(byTitles.get(t) ?? []), x]);

const doubts = [];
const titres = {};
/** Titres choisis à la main, à retrouver dans l'article Wikipédia de la langue : article → titre affiché. */
const chosen = new Map();
for (const f of films) {
  const forced = byId.find((x) => x.item.endsWith(`/${FILM_IDS[f.id]}`));
  const found = forced ?? [f.titre, ...f.alt].flatMap((t) => byTitles.get(t) ?? []).filter((x) => same(f, x)).sort((a, b) => b.links - a.links)[0];
  const own = fix.titres[f.id];
  if (!found && !own) doubts.push(`${f.id} : introuvable — ${f.titre} (${f.annee}, ${f.auteur})`);
  // « Birdman o (la inesperada virtud de la ignorancia) » → « Birdman ».
  const wiki = found?.wiki?.replace(/( o| oder)? \([^)]*\)$/, '');
  const nom = found?.nom?.replace(/ \(film[^)]*\)$/, '');
  const [titre, ...others] = [...(own ?? []), wiki, nom].filter(Boolean);
  if (!titre) continue;
  if (own && found?.wiki && plain(wiki) !== plain(titre)) chosen.set(found.wiki, titre);
  if (!own && wiki && nom && plain(wiki) !== plain(nom)) doubts.push(`${f.id} : ${wiki} (Wikipédia), ${nom} (Wikidata)`);
  if (!own && !wiki) doubts.push(`${f.id} : ${titre}, sans article Wikipédia`);
  const seen = new Set([plain(titre)]);
  const alt = others.filter((s) => !seen.has(plain(s)) && seen.add(plain(s)));
  titres[f.id] = { titre, ...(alt.length ? { alt } : {}) };
}

// En allemand et en italien, un titre porte souvent un sous-titre : « Vertigo – Aus dem Reich der Toten ». Le début seul suffit.
const noShort = { de: NO_SHORT_DE, it: NO_SHORT_IT }[lang];
if (noShort) {
  const dash = lang === 'it' ? ' - ' : ' – ';
  const main = (s) => (s.includes(dash) ? s.split(dash)[0] : '');
  const all = new Set(Object.values(titres).map((t) => plain(t.titre)));
  const shorts = [];
  for (const [id, t] of Object.entries(titres)) {
    const short = main(t.titre);
    if (!short || noShort.includes(id) || all.has(plain(short)) || (t.alt ?? []).some((s) => plain(s) === plain(short))) continue;
    t.alt = [short, ...(t.alt ?? [])];
    shorts.push(short);
  }
  console.log('Titres courts acceptés :', shorts.join('; '));
}

for (let i = 0; i < chosen.size; i += 50) {
  const lot = [...chosen].slice(i, i + 50);
  const ask = new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', rvsection: '0', titles: lot.map(([a]) => a).join('|'), format: 'json', formatversion: '2' });
  const { query } = await json(`https://${lang}.wikipedia.org/w/api.php?${ask}`);
  const intro = new Map(query.pages.map((p) => [p.title, p.revisions?.[0].slots.main.content ?? '']));
  for (const [article, titre] of lot) if (!plain(intro.get(article)).includes(plain(titre))) doubts.push(`${article} : « ${titre} » absent de l'introduction Wikipédia`);
}

console.timeEnd('films');
console.time('personnes');
// Personnes, retrouvées par le titre de leur article Wikipédia français : 50 noms par requête, une requête à la fois.
const ours = [...new Set(films.flatMap((f) => [...people(f.auteur), ...(f.acteurs ?? [])]))].filter((p) => p.includes(' '));
const local = new Map();
for (let i = 0; i < ours.length; i += 50) {
  const ask = new URLSearchParams({ action: 'wbgetentities', sites: 'frwiki', titles: ours.slice(i, i + 50).join('|'), props: 'labels|sitelinks', sitefilter: 'frwiki', languages: `${lang}|mul`, format: 'json' });
  const { entities } = await json(`https://www.wikidata.org/w/api.php?${ask}`);
  for (const e of Object.values(entities)) {
    const nom = (e.labels?.[lang] ?? e.labels?.mul)?.value;
    if (nom) local.set(plain(e.sitelinks.frwiki.title), nom);
  }
}
const personnes = {};
const unknown = [];
for (const p of ours) {
  const nom = fix.personnes[p] ?? local.get(plain(p));
  if (nom === undefined) unknown.push(p);
  else if (nom !== p) personnes[p] = nom;
}
writeJson(lang, 'films.json', { titres, personnes });
console.timeEnd('personnes');
console.log(`films.json : ${Object.keys(titres).length} titres sur ${films.length}, ${Object.keys(personnes).length} noms de personnes qui changent, ${unknown.length} noms sans fiche`);
for (const d of doubts) console.log('À RELIRE', d);
console.log('Personnes traduites :', Object.entries(personnes).map(([a, b]) => `${a} → ${b}`).join('; '));
console.log('Noms sans fiche, laissés tels quels :', unknown.join('; '));
