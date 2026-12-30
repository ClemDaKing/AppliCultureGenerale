// Outils communs aux scripts qui préparent les données traduites (src/data/i18n/<langue>/).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);

/** Langue demandée en argument. */
export function language() {
  const lang = process.argv[2];
  if (!/^(en|es|de|it)$/.test(lang ?? '')) throw new Error('Langue attendue : en, es, de ou it');
  return lang;
}

export async function download(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'quiz-i18n-check/1.0', Accept: 'application/json' }, signal: AbortSignal.timeout(50_000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
}
export const json = async (url) => (await download(url)).json();

/** Résultats d'une requête Wikidata (CC0), en objets simples. */
export async function wikidata(query) {
  const { results } = await json(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`);
  return results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
}

/** Nom d'un élément Wikidata dans une langue, sinon son nom multilingue (« mul » : Oslo, Juneau…). */
export const label = (item, name, lang) => `OPTIONAL { ?${item} rdfs:label ?${name}0 FILTER(lang(?${name}0) = "${lang}") }
  OPTIONAL { ?${item} rdfs:label ?${name}1 FILTER(lang(?${name}1) = "mul") } BIND(COALESCE(?${name}0, ?${name}1) AS ?${name}) FILTER(BOUND(?${name}))`;

/** Données françaises d'un thème. */
export const french = (file) => JSON.parse(readFileSync(new URL(`src/data/themes/${file}`, root), 'utf8'));
export const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Comparaison sans accents, casse ni ponctuation. */
export const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\d]/gu, '');

function save(lang, file, text) {
  const dir = new URL(`src/data/i18n/${lang}/`, root);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL(file, dir), `${text}\n`);
}
const block = (entries, indent) => `{\n${entries.map(([id, v]) => `${indent}  ${JSON.stringify(id)}: ${JSON.stringify(v)}`).join(',\n')}\n${indent}}`;

/** Écrit des groupes de traductions, une par ligne : `{ villes: {…}, regions: {…} }`. */
export function writeJson(lang, file, groups) {
  save(lang, file, `{\n${Object.entries(groups).map(([name, g]) => `  ${JSON.stringify(name)}: ${block(Object.entries(g), '  ')}`).join(',\n')}\n}`);
}

/** Écrit une traduction par ligne, puis la liste des points à relire. */
export function write(lang, file, entries, doubts, expected) {
  save(lang, file, block(entries, ''));
  console.log(`${file} : ${entries.length} entrées sur ${expected}`);
  for (const d of doubts) console.log('À RELIRE', d);
}
