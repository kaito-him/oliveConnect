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
        padding: 'var(--sp-12) var(--sp-6)',
        textAlign: 'center',
        color: 'var(--c-muted)',
        gap: 'var(--sp-4)',
        border: '2px dashed var(--c-border-strong)',
        background: 'var(--c-surface)',
        borderRadius: 'var(--radius-xl)',
      }}
    >
      <span
        style={{
          width: '96px',
          height: '96px',
          fontSize: '2.5rem',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--c-primary-deep)',
          background: 'var(--c-primary-soft)',
          borderRadius: '0 48px 0 48px',
        }}
        aria-hidden="true"
      >
        {display}
      </span>
      <p
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.5rem',
          fontWeight: 600,
          lineHeight: 'var(--line-height-tight)',
          color: 'var(--c-ink)',
          maxWidth: '360px',
        }}
      >
        {message}
      </p>
      {children}
    </div>
  );
}
