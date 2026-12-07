import React from 'react';

/** @param {'sm'|'md'|'lg'} [size='md'] */
export default function Spinner({ size = 'md', label = 'Chargement…' }) {
  const cls = ['spinner', size === 'lg' ? 'spinner-lg' : ''].filter(Boolean).join(' ');
  return (
    <span role="status" aria-label={label}>
      <span className={cls} aria-hidden="true" />
    </span>
  );
}
