// Noms des éléments chimiques dans une langue : écrit src/data/i18n/<langue>/elements.json.
// Usage : node scripts/i18n-elements.mjs en
//
// Sources : Wikidata (CC0) pour le nom, le symbole et le numéro ; PubChem (domaine public) en contrôle, pour l'anglais.
// Le numéro et le symbole doivent concorder avec les données françaises. Un nom différent dans la seconde source est gardé
// comme autre réponse acceptée, et signalé : chaque ligne « À RELIRE » doit être regardée avant publication.
import { ELEMENTS_DE } from './i18n-fix-de.mjs';
import { ELEMENTS_IT } from './i18n-fix-it.mjs';
import { ELEMENTS_ES } from './i18n-fix-es.mjs';
import { capital, french, json, label, language, wikidata, write } from './i18n-sources.mjs';

const lang = language();
/** Variantes courantes, absentes des noms principaux des deux sources. */
const EXTRA = { en: { 16: ['Sulphur'], 74: ['Wolfram'] }, es: ELEMENTS_ES, de: ELEMENTS_DE, it: ELEMENTS_IT };

const [names, pubchem] = await Promise.all([
  wikidata(`SELECT ?z ?sym ?nom WHERE { ?e wdt:P31 wd:Q11344; wdt:P1086 ?z; wdt:P246 ?sym. ${label('e', 'nom', lang)} }`),
  lang === 'en' ? json('https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON') : null,
]);
const second = new Map((pubchem?.Table.Row ?? []).map(({ Cell }) => [Number(Cell[0]), { symbol: Cell[1], name: Cell[2] }]));
const elements = french('elements.json');
const entries = [];
const doubts = [];
for (const { z, symbole } of elements) {
  const found = names.filter((b) => Number(b.z) === z);
  const other = second.get(z);
  if (found.length !== 1) {
    doubts.push(`${z} ${symbole} : ${found.length} noms dans Wikidata`);
    continue;
  }
  const nom = capital(found[0].nom);
  const symbols = [found[0].sym, ...(other ? [other.symbol] : [])];
  if (symbols.some((s) => s !== symbole)) doubts.push(`${z} : symbole ${symbole} ici, ${symbols.join(' et ')} ailleurs`);
  const alt = [...(EXTRA[lang]?.[z] ?? [])];
  if (other && other.name.toLowerCase() !== nom.toLowerCase()) {
    alt.unshift(other.name);
    doubts.push(`${z} ${symbole} : « ${nom} » (Wikidata), « ${other.name} » (PubChem)`);
  }
  entries.push([String(z), { nom, ...(alt.length ? { alt } : {}) }]);
}
write(lang, 'elements.json', entries, doubts, elements.length);
