// Noms des éléments chimiques dans une langue : écrit src/data/i18n/<langue>/elements.json.
// Usage : node scripts/i18n-elements.mjs en
//
// Sources : Wikidata (CC0) pour le nom, le symbole et le numéro ; PubChem (domaine public) en contrôle, pour l'anglais.
// Le numéro et le symbole doivent concorder avec les données françaises. Un nom différent dans la seconde source est gardé
// comme autre réponse acceptée, et signalé : chaque ligne « À RELIRE » doit être regardée avant publication.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const lang = process.argv[2];
if (!/^(en|es|de|it)$/.test(lang ?? '')) throw new Error('Langue attendue : en, es, de ou it');
const root = new URL('..', import.meta.url);
/** Variantes courantes, absentes des noms principaux des deux sources. */
const EXTRA = { en: { 16: ['Sulphur'], 74: ['Wolfram'] } };
const QUERY = `SELECT ?z ?sym ?nom WHERE {
  ?e wdt:P31 wd:Q11344; wdt:P1086 ?z; wdt:P246 ?sym; rdfs:label ?nom. FILTER(lang(?nom) = "${lang}") }`;

async function json(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'quiz-i18n-check/1.0', Accept: 'application/json' }, signal: AbortSignal.timeout(50_000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const [wikidata, pubchem] = await Promise.all([
  json(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(QUERY)}`),
  lang === 'en' ? json('https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON') : null,
]);
const second = new Map((pubchem?.Table.Row ?? []).map(({ Cell }) => [Number(Cell[0]), { symbol: Cell[1], name: Cell[2] }]));
const french = JSON.parse(readFileSync(new URL('src/data/themes/elements.json', root), 'utf8'));
const lines = [];
const doubts = [];
for (const { z, symbole } of french) {
  const found = wikidata.results.bindings.filter((b) => Number(b.z.value) === z);
  const other = second.get(z);
  if (found.length !== 1) {
    doubts.push(`${z} ${symbole} : ${found.length} noms dans Wikidata`);
    continue;
  }
  const nom = capital(found[0].nom.value);
  const symbols = [found[0].sym.value, ...(other ? [other.symbol] : [])];
  if (symbols.some((s) => s !== symbole)) doubts.push(`${z} : symbole ${symbole} ici, ${symbols.join(' et ')} ailleurs`);
  const alt = [...(EXTRA[lang]?.[z] ?? [])];
  if (other && other.name.toLowerCase() !== nom.toLowerCase()) {
    alt.unshift(other.name);
    doubts.push(`${z} ${symbole} : « ${nom} » (Wikidata), « ${other.name} » (PubChem)`);
  }
  lines.push(`  "${z}": ${JSON.stringify({ nom, ...(alt.length ? { alt } : {}) })}`);
}
const dir = new URL(`src/data/i18n/${lang}/`, root);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('elements.json', dir), `{\n${lines.join(',\n')}\n}\n`);
console.log(`${lines.length} noms sur ${french.length}`);
for (const d of doubts) console.log('À RELIRE', d);
