import React from 'react';

import { formatKg } from '../../../utils/format.js';

const dayLabel = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'numeric' });
};

/**
 * 14-day CSS bar chart of the effective capacity. Days with a per-day override are highlighted
 * with the accent colour (and say so in text, so colour is never the only cue).
 * @param {{date: string, kg: number}[]} jours
 * @param {(date: string) => boolean} isOverride
 */
export default function CapaciteBars({ jours, isOverride }) {
  const max = Math.max(1, ...jours.map((j) => j.kg));
  return (
    <figure className="cap-chart" aria-label="Capacité effective des 14 prochains jours">
      <ol className="cap-bars">
        {jours.map((j) => {
          const over = isOverride(j.date);
          const closed = j.kg === 0;
          return (
            <li key={j.date} className="cap-col">
              <span className="cap-value">{closed ? 'Fermé' : formatKg(j.kg)}</span>
              <span className="cap-track">
                <span
                  className={`cap-bar${over ? ' is-override' : ''}`}
                  style={{ height: `${closed ? 2 : Math.max(4, (j.kg / max) * 100)}%` }}
                />
              </span>
              <span className="cap-day">{dayLabel(j.date)}</span>
              {over && <span className="cap-tag">Spécifique</span>}
            </li>
          );
        })}
      </ol>
      <figcaption className="cap-legend">
        <span className="cap-swatch" aria-hidden="true" /> Capacité par défaut
        <span className="cap-swatch is-override" aria-hidden="true" /> Capacité spécifique à ce jour
      </figcaption>
      <style>{`
        .cap-chart { margin: 0; }
        .cap-bars { list-style: none; display: flex; gap: var(--sp-2); overflow-x: auto; padding-bottom: var(--sp-2); }
        .cap-col { flex: 1 0 64px; display: flex; flex-direction: column; align-items: center; gap: var(--sp-1); font-size: var(--font-size-xs); }
        .cap-value { font-weight: 700; text-align: center; min-height: 2.4em; }
        .cap-track { display: flex; align-items: flex-end; width: 100%; height: 160px; }
        .cap-bar { display: block; width: 100%; background: var(--c-secondary); border: 1px solid var(--c-primary); border-radius: var(--radius-sm) var(--radius-sm) 0 0; }
        .cap-bar.is-override { background: var(--c-accent); border: 2px solid var(--c-ink); }
        .cap-day { text-align: center; }
        .cap-tag { background: var(--c-accent); color: var(--c-ink); border: 1px solid var(--c-ink); border-radius: var(--radius-full); padding: 0 var(--sp-2); font-weight: 700; }
        .cap-legend { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); margin-top: var(--sp-3); font-size: var(--font-size-sm); }
        .cap-swatch { width: 16px; height: 16px; background: var(--c-secondary); border: 1px solid var(--c-primary); display: inline-block; }
        .cap-swatch.is-override { background: var(--c-accent); border: 2px solid var(--c-ink); margin-left: var(--sp-4); }
      `}</style>
    </figure>
  );
}
