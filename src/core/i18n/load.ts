// Chargement des langues à la demande : un joueur ne télécharge que la sienne.
import type { Locale } from './locale';
import { FR, type LocalePack } from './pack';

/** Langues prêtes. Chacune s'ajoute ici avec un `import()`, quand son contenu est complet. */
const LOADERS: Readonly<Partial<Record<Locale, () => Promise<LocalePack>>>> = {
  fr: () => Promise.resolve(FR),
};

/** Langue demandée, ou français si elle n'est pas encore traduite. */
export function loadPack(locale: Locale): Promise<LocalePack> {
  return LOADERS[locale]?.() ?? Promise.resolve(FR);
}
