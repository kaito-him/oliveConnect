import React from 'react';

import { formatDateTime } from '../../../utils/format.js';
import Badge from '../ui/Badge.jsx';

const ACCENT_TYPES = new Set(['MATURITE_OPTIMALE', 'PLUIE']);

/**
 * Card for one alert in a kanban column.
 * @param {import('../../../models/Alerte.js').Alerte} alerte
 * @param {boolean} selected
 * @param {() => void} onSelect
 */
export default function AlerteCard({ alerte, selected, onSelect }) {
  const accent = ACCENT_TYPES.has(alerte.typeCode);
  const age = alerte.dateSignalement
    ? Math.floor((Date.now() - new Date(alerte.dateSignalement).getTime()) / 60000)
    : null;

  const ageLabel = age === null ? ''
    : age < 60 ? `${age} min`
    : age < 1440 ? `${Math.floor(age / 60)} h`
    : `${Math.floor(age / 1440)} j`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } }}
      className={`alerte-card alerte-card--${alerte.statut}${accent ? ' alerte-card--accent' : ''}${selected ? ' is-selected' : ''}`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--sp-2)' }}>
        <Badge code={alerte.typeCode} />
        {ageLabel && <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>{ageLabel}</span>}
      </div>
      <div style={{ marginTop: 'var(--sp-2)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
        {alerte.vergerNom || alerte.vergerId}
      </div>
      <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--c-muted)' }}>
        {alerte.agriculteurNom}
      </div>
    </div>
  );
}
