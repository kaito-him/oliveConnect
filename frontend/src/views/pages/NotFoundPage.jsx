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
        minHeight: 'calc(100dvh - 64px)',
        padding: 'var(--sp-12) var(--sp-4)',
        textAlign: 'center',
        gap: 'var(--sp-4)',
        backgroundColor: 'var(--c-ink-deep)',
        backgroundImage: 'var(--texture-leaf), var(--grad-banner)',
        backgroundSize: '96px 96px, 100% 100%, 100% 100%',
        backgroundRepeat: 'repeat, no-repeat, no-repeat',
      }}
    >
      <span style={{ fontSize: '8rem', lineHeight: 1, display: 'inline-flex', alignItems: 'center', color: 'var(--c-primary)', opacity: 0.4 }} aria-hidden="true"><FiCompass /></span>
      <h1
        style={{
          fontSize: '4rem',
          fontWeight: 700,
          color: 'var(--c-bg)',
          lineHeight: 1,
        }}
      >
        404
      </h1>
      <p
        style={{
          fontSize: 'var(--font-size-lg)',
          color: 'var(--c-bg)',
          fontWeight: 600,
        }}
      >
        Page introuvable
      </p>
      <p style={{ color: 'var(--c-secondary)', maxWidth: '340px', fontSize: 'var(--font-size-sm)' }}>
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 'var(--sp-2)', background: 'var(--grad-sun)', borderColor: 'var(--c-accent-deep)' }}>
        Retour à l'accueil
      </Link>
    </div>
  );
}
