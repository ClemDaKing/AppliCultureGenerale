// États visuels d'un item dans un renderer (carte, grille…), repris du prototype.
export type Mark = 'ok' | 'bad' | 'hint' | 'sel' | 'lit';
export type Marks = ReadonlyMap<string, Mark>;
