// Réglages de partie : nombre de questions, façon de répondre, et options propres au thème.
import { Fragment } from 'react';
import { CONTINENTS } from '../../core/themes/countries';
import type { Continent, ElementRange, FilmFilter, GameOptions, QuestionCount, Theme } from '../../core/types';
import { useLanguage } from '../i18n/language';

interface Props {
  readonly theme: Theme;
  readonly opts: GameOptions;
  readonly onChange: (opts: GameOptions) => void;
}

const COUNTS: readonly { readonly id: string; readonly value: QuestionCount }[] = [
  { id: 'c10', value: 10 },
  { id: 'c20', value: 20 },
  { id: 'call', value: 'all' },
];

const RANGES: readonly { readonly id: string; readonly value: ElementRange }[] = [
  { id: 'e20', value: 20 },
  { id: 'e36', value: 36 },
  { id: 'eall', value: 'all' },
];

const FILMS: readonly FilmFilter[] = ['all', 'fr', 'etranger', 'primes'];

export function Settings({ theme, opts, onChange }: Props) {
  const { pack, t: { settings: t } } = useLanguage();
  const set = (patch: Partial<GameOptions>) => onChange({ ...opts, ...patch });
  return (
    <div className="settings">
      {theme.settings.includes('count') && (
        <div className="setting">
          <span className="label">{t.count}</span>
          <div className="seg">
            {COUNTS.map((c) => (
              <Fragment key={c.id}>
                <input type="radio" name="count" id={c.id} checked={opts.count === c.value} onChange={() => set({ count: c.value })} />
                <label htmlFor={c.id}>{c.value === 'all' ? t.all : c.value}</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      <div className="setting">
        <span className="label">{t.style}</span>
        <div className="seg">
          <input type="radio" name="style" id="s-qcm" checked={opts.style === 'qcm'} onChange={() => set({ style: 'qcm' })} />
          <label htmlFor="s-qcm">{t.styles.qcm}</label>
          <input type="radio" name="style" id="s-type" checked={opts.style === 'type'} onChange={() => set({ style: 'type' })} />
          <label htmlFor="s-type">{t.styles.type}</label>
        </div>
      </div>
      {/* Outre-mer et grands fleuves : thèmes sur la France, joués en français seulement. */}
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
          <span className="label">{t.continent}</span>
          <div className="seg wide">
            {(['all', ...CONTINENTS] as const).map((c: Continent | 'all', k) => (
              <Fragment key={c}>
                <input type="radio" name="continent" id={`ct-${k}`} checked={opts.continent === c} onChange={() => set({ continent: c })} />
                <label htmlFor={`ct-${k}`}>{c === 'all' ? t.world : pack.texts.countries.continents[c]}</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      {theme.settings.includes('elements') && (
        <div className="setting">
          <span className="label">{t.elements}</span>
          <div className="seg">
            {RANGES.map((r) => (
              <Fragment key={r.id}>
                <input type="radio" name="elements" id={r.id} checked={opts.elements === r.value} onChange={() => set({ elements: r.value })} />
                <label htmlFor={r.id}>{r.value === 'all' ? t.allOf(theme.items.length) : t.first(r.value)}</label>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      {theme.settings.includes('films') && (
        <div className="setting">
          <span className="label">{t.films}</span>
          <div className="seg wide">
            {FILMS.map((f) => (
              <Fragment key={f}>
                <input type="radio" name="films" id={`f-${f}`} checked={opts.films === f} onChange={() => set({ films: f })} />
                <label htmlFor={`f-${f}`}>{t.filmFilters[f]} ({theme.pool({ ...opts, films: f }).length})</label>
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
