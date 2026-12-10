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
        gap: 'var(--sp-3)',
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
              minHeight: '72px',
              padding: 'var(--sp-3) var(--sp-4)',
              border: `2px solid ${selected ? (opt.value === 'URGENTE' ? 'var(--c-danger)' : 'var(--c-ink)') : 'var(--c-border-strong)'}`,
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'var(--font-serif)',
              fontSize: 'var(--font-size-xl)',
              fontWeight: selected ? 700 : 600,
              color: selected ? 'var(--c-bg)' : 'var(--c-ink)',
              background: selected ? (opt.value === 'URGENTE' ? 'var(--c-danger)' : 'var(--c-ink)') : 'var(--c-surface)',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
