import React from 'react';
import { FiInbox } from 'react-icons/fi';

export default function EmptyState({ message = 'Aucun résultat.', icon, children }) {
  const display = icon !== undefined ? icon : <FiInbox />;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--sp-16) var(--sp-4)',
        textAlign: 'center',
        color: '#5a6a4e',
        gap: 'var(--sp-4)',
      }}
    >
      <span style={{ fontSize: '3rem', display: 'inline-flex', alignItems: 'center' }} aria-hidden="true">{display}</span>
      <p style={{ fontSize: 'var(--font-size-base)', maxWidth: '360px' }}>{message}</p>
      {children}
    </div>
  );
}
