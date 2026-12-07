import React from 'react';
import { Link } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: 'var(--sp-8) var(--sp-4)',
        textAlign: 'center',
        gap: 'var(--sp-4)',
      }}
    >
      <span style={{ fontSize: '5rem', lineHeight: 1, display: 'inline-flex', alignItems: 'center' }} aria-hidden="true"><FiCompass /></span>
      <h1
        style={{
          fontSize: 'var(--font-size-4xl)',
          fontWeight: 800,
          color: 'var(--c-primary)',
          lineHeight: 1,
        }}
      >
        404
      </h1>
      <p
        style={{
          fontSize: 'var(--font-size-lg)',
          color: 'var(--c-ink)',
          fontWeight: 600,
        }}
      >
        Page introuvable
      </p>
      <p style={{ color: '#5a6a4e', maxWidth: '340px', fontSize: 'var(--font-size-sm)' }}>
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 'var(--sp-2)' }}>
        Retour à l'accueil
      </Link>
    </div>
  );
}
