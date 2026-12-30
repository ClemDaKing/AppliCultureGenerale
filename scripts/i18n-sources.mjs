// Outils communs aux scripts qui préparent les données traduites (src/data/i18n/<langue>/).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url);

/** Langue demandée en argument. */
export function language() {
  const lang = process.argv[2];
  if (!/^(en|es|de|it)$/.test(lang ?? '')) throw new Error('Langue attendue : en, es, de ou it');
  return lang;
}

/** Dossier facultatif (I18N_CACHE) où garder les réponses : une reprise ne redemande que ce qui manque. */
const cache = process.env.I18N_CACHE;

/** Texte d'une adresse, avec trois essais : les services publics refusent ou tardent par moments. */
export async function download(url, options = {}, tries = 3) {
  const file = cache && join(cache, createHash('sha256').update(url + (options.body ?? '')).digest('hex'));
  if (file && existsSync(file)) return readFileSync(file, 'utf8');
  try {
    const r = await fetch(url, { ...options, headers: { 'User-Agent': 'quiz-i18n-check/1.0', Accept: 'application/json' }, signal: AbortSignal.timeout(25_000) });
    if (!r.ok) throw Object.assign(new Error(`${r.status} ${url.slice(0, 120)}`), { wait: Number(r.headers.get('retry-after')) });
    const text = await r.text();
    if (file) writeFileSync(file, text);
    return text;
  } catch (e) {
    if (tries <= 1) throw e;
    await new Promise((done) => setTimeout(done, Math.min(e.wait || 3, 30) * 1000));
    return download(url, options, tries - 1);
  }
}
export const json = async (url, options) => JSON.parse(await download(url, options));

/** Résultats d'une requête Wikidata (CC0), en objets simples. Envoyée en POST : les longues listes dépassent la taille d'une adresse. */
export async function wikidata(query) {
  const { results } = await json('https://query.wikidata.org/sparql', { method: 'POST', body: new URLSearchParams({ query, format: 'json' }) });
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
