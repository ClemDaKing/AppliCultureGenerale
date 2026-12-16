// Réglages de partie : nombre de questions, façon de répondre, et options propres au thème.
import { Fragment } from 'react';
import { CONTINENTS } from '../../core/themes/drapeaux';
import type { Continent, ElementRange, FilmFilter, GameOptions, QuestionCount, Theme } from '../../core/types';

interface Props {
  readonly theme: Theme;
  readonly opts: GameOptions;
  readonly onChange: (opts: GameOptions) => void;
}

const COUNTS: readonly { readonly id: string; readonly value: QuestionCount; readonly label: string }[] = [
  { id: 'c10', value: 10, label: '10' },
  { id: 'c20', value: 20, label: '20' },
  { id: 'call', value: 'all', label: 'Tous' },
];

const RANGES: readonly { readonly id: string; readonly value: ElementRange; readonly label: string }[] = [
  { id: 'e20', value: 20, label: 'Les 20 premiers' },
  { id: 'e36', value: 36, label: 'Les 36 premiers' },
  { id: 'eall', value: 'all', label: 'Tous' },
];

const FILMS: readonly { readonly value: FilmFilter; readonly label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'fr', label: 'Français' },
  { value: 'etranger', label: 'Étrangers' },
  { value: 'primes', label: 'Primés' },
];

export function Settings({ theme, opts, onChange }: Props) {
  const set = (patch: Partial<GameOptions>) => onChange({ ...opts, ...patch });
  return (
    <div className="settings">
      {theme.settings.includes('count') && (
        <div className="setting">
          <span className="label">Nombre de questions</span>
          <div className="seg">
            {COUNTS.map((c) => (
              <Fragment key={c.id}>
                <input type="radio" name="count" id={c.id} checked={opts.count === c.value} onChange={() => set({ count: c.value })} />
                <label htmlFor={c.id}>{c.label}</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      <div className="setting">
        <span className="label">Façon de répondre</span>
        <div className="seg">
          <input type="radio" name="style" id="s-qcm" checked={opts.style === 'qcm'} onChange={() => set({ style: 'qcm' })} />
          <label htmlFor="s-qcm">4 choix</label>
          <input type="radio" name="style" id="s-type" checked={opts.style === 'type'} onChange={() => set({ style: 'type' })} />
          <label htmlFor="s-type">Taper la réponse</label>
        </div>
      </div>
      {theme.settings.includes('dom') && (
        <div className="setting">
          <span className="label">Territoire</span>
          <label className="check">
            <input type="checkbox" id="dom" checked={opts.dom} onChange={(e) => set({ dom: e.target.checked })} />
            {' '}Inclure l'outre-mer <span className="muted">(sauf carte)</span>
          </label>
        </div>
      )}
      {theme.settings.includes('continent') && (
        <div className="setting">
          <span className="label">Continent</span>
          <div className="seg wide">
            {(['all', ...CONTINENTS] as const).map((c: Continent | 'all', k) => (
              <Fragment key={c}>
                <input type="radio" name="continent" id={`ct-${k}`} checked={opts.continent === c} onChange={() => set({ continent: c })} />
                <label htmlFor={`ct-${k}`}>{c === 'all' ? 'Monde' : c}</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      {theme.settings.includes('elements') && (
        <div className="setting">
          <span className="label">Éléments</span>
          <div className="seg">
            {RANGES.map((r) => (
              <Fragment key={r.id}>
                <input type="radio" name="elements" id={r.id} checked={opts.elements === r.value} onChange={() => set({ elements: r.value })} />
                <label htmlFor={r.id}>{r.value === 'all' ? `Tous (${theme.items.length})` : r.label}</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      {theme.settings.includes('films') && (
        <div className="setting">
          <span className="label">Films</span>
          <div className="seg wide">
            {FILMS.map((f) => (
              <Fragment key={f.value}>
                <input type="radio" name="films" id={`f-${f.value}`} checked={opts.films === f.value} onChange={() => set({ films: f.value })} />
                <label htmlFor={`f-${f.value}`}>{f.label} ({theme.pool({ ...opts, films: f.value }).length})</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      {theme.settings.includes('grands') && (
        <div className="setting">
          <span className="label">Cours d'eau</span>
          <div className="seg">
            <input type="radio" name="grands" id="g-tous" checked={!opts.grands} onChange={() => set({ grands: false })} />
            <label htmlFor="g-tous">Tous ({theme.items.length})</label>
            <input type="radio" name="grands" id="g-5" checked={opts.grands} onChange={() => set({ grands: true })} />
            <label htmlFor="g-5">Les 5 grands fleuves</label>
          </div>
        </div>
      )}
    </div>
  );
}
