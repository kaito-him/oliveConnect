import React from 'react';

const OPTIONS = [
  { value: 'PLANIFIEE', label: 'Planifiée' },
  { value: 'URGENTE', label: 'Urgente' },
];

/**
 * Segmented control: Planifiée | Urgente.
 * @param {'PLANIFIEE'|'URGENTE'} value
 * @param {(value: string) => void} onChange
 */
export default function TypeRecolteToggle({ value, onChange }) {
  function onKeyDown(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    onChange(value === 'PLANIFIEE' ? 'URGENTE' : 'PLANIFIEE');
  }

  return (
    <div
      role="radiogroup"
      aria-label="Type de récolte"
      onKeyDown={onKeyDown}
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        border: '1px solid var(--c-border)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        background: 'var(--c-surface)',
      }}
    >
      {OPTIONS.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(opt.value)}
            style={{
              minHeight: '48px',
              border: 'none',
              cursor: 'pointer',
              fontSize: 'var(--font-size-base)',
              fontWeight: selected ? 700 : 500,
              color: 'var(--c-ink)',
              background: selected ? (opt.value === 'URGENTE' ? 'var(--c-accent)' : 'var(--c-secondary)') : 'transparent',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
