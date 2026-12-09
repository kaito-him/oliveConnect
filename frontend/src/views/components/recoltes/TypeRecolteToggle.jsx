import React from 'react';

// Accent check mark, drawn as a background image on the selected tile
const CHECK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23F2F098' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E\")";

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
              padding: 'var(--sp-3) 44px var(--sp-3) var(--sp-4)',
              border: `2px solid ${selected ? (opt.value === 'URGENTE' ? 'var(--c-danger)' : 'var(--c-ink)') : 'var(--c-border-strong)'}`,
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'var(--font-serif)',
              fontSize: 'var(--font-size-xl)',
              fontWeight: selected ? 700 : 600,
              color: selected ? 'var(--c-bg)' : 'var(--c-ink)',
              background: selected ? (opt.value === 'URGENTE' ? 'var(--c-danger)' : 'var(--c-ink)') : 'var(--c-surface)',
              backgroundImage: selected ? CHECK : 'none',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 14px center',
              backgroundSize: '24px 24px',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
