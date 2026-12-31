// Phrase avec des morceaux mis en avant ou cliquables. Aucune balise ici : l'interface choisit le rendu,
// et chaque langue place les morceaux où sa grammaire les veut.
export type RichPart = string | { readonly strong: string } | { readonly link: string } | { readonly email: string };
export type RichText = readonly RichPart[];
