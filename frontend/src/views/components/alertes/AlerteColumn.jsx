import React from 'react';

import AlerteCard from './AlerteCard.jsx';
import EmptyState from '../ui/EmptyState.jsx';

/**
 * One kanban column.
 * @param {string} title
 * @param {import('../../../models/Alerte.js').Alerte[]} alertes
 * @param {import('../../../models/Alerte.js').Alerte|null} selected
 * @param {(a: object) => void} onSelect
 */
export default function AlerteColumn({ title, alertes, selected, onSelect }) {
  return (
    <div
      style={{
        flex: '1 1 280px',
        minWidth: 0,
        background: 'var(--c-bg)',
        border: '1px solid var(--c-border)',
        borderRadius: 'var(--radius)',
        padding: 'var(--sp-3)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--sp-2)',
      }}
    >
      <h3 style={{ fontSize: 'var(--font-size-base)', margin: 0, fontWeight: 700 }}>
        {title}{' '}
        <span
          style={{
            fontWeight: 400,
            fontSize: 'var(--font-size-sm)',
            background: 'var(--c-border)',
            borderRadius: '999px',
            padding: '0 6px',
          }}
        >
          {alertes.length}
        </span>
      </h3>
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {alertes.length === 0 ? (
          <EmptyState message="Aucune alerte dans cette colonne." />
        ) : (
          alertes.map((a) => (
            <AlerteCard
              key={a.id}
              alerte={a}
              selected={selected?.id === a.id}
              onSelect={() => onSelect(a)}
            />
          ))
        )}
      </div>
    </div>
  );
}
